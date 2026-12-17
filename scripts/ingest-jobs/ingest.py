#!/usr/bin/env python3
"""86list job ingestion.

Pulls REAL, current GTA hospitality job postings from legitimate public sources
and writes lib/generated/jobs.json, which the Next.js app reads at build time.

Sources
  * Government of Canada Job Bank (jobbank.gc.ca) search + posting pages.
    robots.txt allows all agents with Crawl-delay: 5, so every request to
    Job Bank waits >= 5 s. Only postings the employer published directly on
    Job Bank ("Posted on Job Bank") are kept; postings Job Bank mirrors from
    third-party boards (Indeed, Talent.com, ZipRecruiter, ...) are skipped.
  * Employer careers boards on public ATS APIs whose robots.txt and published
    terms allow reading them (see ATS_SOURCES below):
      - Workable public job-widget API (apply.workable.com): JOEY, LOCAL, COBS Bread
      - Greenhouse Job Board API (boards-api.greenhouse.io; documented as public
        and unauthenticated, built for careers pages): Soho House, CookUnity,
        Quantum Coffee
      - Breezy HR public JSON feed + JobPosting markup the employer publishes
        for Google Jobs: The Monocle Cafe, Nando's Canada
      - BambooHR public careers JSON (`/<slug>.bamboohr.com/careers/list`):
        Ruth's Chris (Toronto / Markham / Mississauga), Demetres, Wingstop Canada
      - Humi ApplyToJobs (`/<slug>.applytojobs.ca`) JobPosting JSON-LD via sitemap:
        Big League Food Company, Pilot Coffee Roasters, The Food Dudes
      - JazzHR (`/<slug>.applytojob.com`) JobPosting JSON-LD via apply listing:
        Impact Kitchen
    NOT used because robots.txt disallows generic crawlers or terms are unclear:
    SmartRecruiters (Oliver & Bonacini, Eataly, Hotel X), Workday (MLSE), UltiPro,
    iCIMS. No Indeed / LinkedIn / Glassdoor.
  Every source fails soft: if one is down the others still publish, and that
  source's last good postings are carried over for up to 3 days.

Nothing is invented: pay is only shown when the posting states it, otherwise
"Pay not disclosed". Postings older than MAX_AGE_DAYS or past their expiry
date are dropped.

Usage
  python3 scripts/ingest-jobs/ingest.py            # full run (uses detail cache)
  python3 scripts/ingest-jobs/ingest.py --quick    # list pages only, reuse cached details
"""
from __future__ import annotations

import argparse
import datetime as dt
import html
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_PATH = os.path.join(ROOT, "lib", "generated", "jobs.json")
JOBS_ARCHIVE = os.path.join(ROOT, "lib", "generated", "jobs-archive.json")
VENUES_ARCHIVE = os.path.join(ROOT, "lib", "generated", "venues-archive.json")
LANDINGS_ARCHIVE = os.path.join(ROOT, "lib", "generated", "landings-archive.json")
STATE_DIR = os.path.join(os.path.dirname(__file__), "state")
DETAIL_CACHE = os.path.join(STATE_DIR, "jobbank-details.json")
LIST_CACHE = os.path.join(STATE_DIR, "jobbank-list.json")
ATS_DETAIL_CACHE = os.path.join(STATE_DIR, "ats-details.json")
# Role-city landings are built when a combo has at least this many open jobs (keep in sync with lib/site.ts).
MIN_LANDING_JOBS = 3

UA = "86listIngest/0.1 (+https://86list.ca/; job-board preview)"
TZ = ZoneInfo("America/Toronto")
MAX_AGE_DAYS = 30            # Job Bank postings
# Employer boards only list currently-open postings. Publish dates can be years old on
# evergreen talent-pool reqs (Greenhouse/BambooHR), so allow a long window and only
# drop multi-year abandoned stubs.
ATS_MAX_AGE_DAYS = 365 * 4
CARRY_OVER_DAYS = 3
JOBBANK_DELAY = 5.2  # robots.txt Crawl-delay: 5
ATS_DETAIL_DELAY = 0.4       # polite pause between uncached ATS detail page fetches
TORONTO_CITY_ID = "22437"  # Job Bank community id for Toronto (ON)
RADIUS_KM = "50"

# NOC 2021 unit groups for kitchen + front-of-house roles
JOBBANK_NOCS = {
    "65200": "Food and beverage servers",
    "64301": "Bartenders",
    "64300": "Hosts / maitre d'",
    "63200": "Cooks",
    "62200": "Chefs",
    "65201": "Kitchen helpers / food counter",
}

WORKABLE_ACCOUNTS = {
    # account slug: (display employer, official site)
    "joey-restaurants-1": ("JOEY Restaurants", "https://joeyrestaurants.com/"),
    "local-490": ("LOCAL Public Eatery", "https://localpubliceatery.com/"),
    "cobs-bread-2": ("COBS Bread", "https://www.cobsbread.com/"),
}
GREENHOUSE_BOARDS = {
    # board token: (display employer, official site)
    "sohohouseco": ("Soho House", "https://www.sohohouse.com/"),
    "cookunity": ("CookUnity", "https://www.cookunity.com/"),
    "quantumcoffee": ("Quantum Coffee", "https://www.quantumcoffee.ca/"),
}
BREEZY_COMPANIES = {
    # subdomain: (display employer, official site)
    "monocle": ("The Monocle Café", "https://monocle.com/"),
    "nando-s": ("Nando's", "https://www.nandos.ca/"),
}
BAMBOOHR_BOARDS = {
    # subdomain: (display employer, official site)
    "rct": ("Ruth's Chris Steak House Toronto", "https://www.ruthschris.com/"),
    "rcm": ("Ruth's Chris Steak House Markham", "https://www.ruthschris.com/"),
    "rcmississauga": ("Ruth's Chris Steak House Mississauga", "https://www.ruthschris.com/"),
    "demetres": ("Demetres", "https://demetres.com/"),
    "wingcanada": ("Wingstop", "https://www.wingstop.ca/"),
}
HUMI_BOARDS = {
    # applytojobs.ca slug: (display employer, official site)
    # note: Big League's Humi slug is misspelled without the 'p' in "company"
    "bigleaguefoodcomany": ("Big League Food Company", "https://www.bigleaguefoodcompany.com/"),
    "pilotcoffeeroasters": ("Pilot Coffee Roasters", "https://www.pilotcoffee.com/"),
    "thefooddudes": ("The Food Dudes", "https://www.thefooddudes.com/"),
}
JAZZHR_BOARDS = {
    # applytojob.com slug: (display employer, official site)
    "impactkitchen": ("Impact Kitchen", "https://www.impactkitchen.com/"),
}

# Optional per-feed title filters (applied after GTA location checks).
TITLE_EXCLUDE = {
    "workable:cobs-bread-2":
        r"\b(area manager|project manager|retail construction|finance|marketing|information technology|\bit\b)\b",
    "greenhouse:cookunity":
        r"\b(ai\b|engineer|marketplace|product\b|software|data\b|marketing|sustainability lead|warehouse)\b",
    "humi:pilotcoffeeroasters":
        r"\b(marketing|brand|creative|technician|tech\b|software|engineer|corporate)\b",
    "humi:bigleaguefoodcomany":
        r"\b(nutritionist|store manager|assistant store manager)\b",
    "jazzhr:impactkitchen":
        r"\b(general manager|experience manager|production manager|assistant culinary|assistant commissary)\b",
}
TITLE_INCLUDE = {
    # CookUnity: keep kitchen / food-safety / hourly kitchen only (exclude list is the main gate).
    "greenhouse:cookunity":
        r"\b(culinary|kitchen|cook|chef|steward|dish|food safety|sanitation|fulfillment|hourly)\b",
    "humi:pilotcoffeeroasters":
        r"\b(barista|cafe|supervisor|roaster|coffee|keyholder)\b",
}

GTA_CITIES = {
    "toronto", "scarborough", "etobicoke", "north york", "east york", "york",
    "mississauga", "brampton", "caledon", "markham", "vaughan", "concord",
    "woodbridge", "woodbrige", "maple", "thornhill", "richmond hill", "aurora", "newmarket",
    "king city", "stouffville", "whitchurch-stouffville", "oakville", "burlington",
    "milton", "halton hills", "halton", "georgetown", "pickering", "ajax", "whitby",
    "oshawa", "uxbridge", "bolton", "unionville", "east gwillimbury",
    "kleinburg", "brooklin", "gta", "greater toronto area", "greater toronto",
}
TORONTO_DISTRICTS = {"scarborough", "etobicoke", "north york", "east york", "york"}
GTA_CITY_ALIASES = {
    "gta": "Toronto",
    "greater toronto area": "Toronto",
    "greater toronto": "Toronto",
    "woodbrige": "Woodbridge",  # Demetres BambooHR typo
    "halton": "Halton Hills",
    "kleinburg": "Kleinburg",
    "brooklin": "Whitby",
}

_last_jobbank = 0.0
JOBBANK_ERRORS: list[str] = []


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def fetch(url: str, *, data: bytes | None = None, headers: dict | None = None, polite_jobbank=False) -> str:
    global _last_jobbank
    if polite_jobbank:
        wait = JOBBANK_DELAY - (time.time() - _last_jobbank)
        if wait > 0:
            time.sleep(wait)
    cmd = ["curl", "-sS", "--compressed", "--max-time", "60", "-A", UA,
           "-H", "Accept-Language: en-CA,en;q=0.9", "-w", "\n%{http_code}"]
    for k, v in (headers or {}).items():
        cmd += ["-H", f"{k}: {v}"]
    if data is not None:
        cmd += ["--data-binary", "@-"]
    cmd.append(url)
    for attempt in range(3):
        r = subprocess.run(cmd, input=data, capture_output=True)
        if polite_jobbank:
            _last_jobbank = time.time()
        out = r.stdout.decode("utf-8", "replace")
        body, _, code = out.rpartition("\n")
        if r.returncode == 0 and code.strip() == "200":
            return body
        log(f"  fetch failed ({attempt + 1}/3) {url}: rc={r.returncode} http={code.strip()} {r.stderr.decode()[:200]}")
        time.sleep(10 * (attempt + 1))
    raise RuntimeError(f"failed to fetch {url}")


def clean(s: str | None) -> str:
    if not s:
        return ""
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def slug(s: str) -> str:
    s = html.unescape(s).lower()
    s = re.sub(r"[’'`]", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:60] or "x"


def today() -> dt.date:
    return dt.datetime.now(TZ).date()


# ---------------------------------------------------------------- classification

ROLE_RULES = [
    ("dishwasher", r"dish ?washer|kitchen porter|kitchen helper|kitchen aide|steward|pot washer|utility (worker|person)"),
    ("server", r"server\s*/\s*bartender|bartender\s*/\s*server|server\s*&\s*bartender"),
    ("bartender", r"bartender|barback|bar back|mixologist|performance bar"),
    ("host", r"\bhost|hostess|ma[iî]tre d|guest experience team (member|lead)"),
    ("server", r"\bserver|waiter|waitress|sommelier|busser|bus person|food runner|\brunner\b|captain|service assistant|server assistant|server liaison|banquet attendant|front of house nandoca|foh nandoca"),
    ("barista", r"\bbarista|keyholder|cafe supervisor|shift supervisor|\bartisan\b|sales assistant|sales associate|foh team member|(?:coffee )?roaster\b"),
    ("chef", r"\bchef|sous|chef de partie|de cuisine|culinary lead|culinary supervisor"),
    ("prep-cook", r"prep(aration)? cook|assistant cook|cook helper|cook's helper|cook assistant|commis|\bbaker\b|commissary production"),
    ("line-cook", r"\bcook\b|line cook|grill|pizzaiolo|pizza maker|tandoor|sushi|broiler|sides? cook|salad/?\s*pantry|pantry cook|back of house nandoca|boh nandoca|crew member|culinary experience team (member|lead)|food safety|fulfillment team|sanitation|cafe cook|hourly positions"),
]
# Titles that are never hospitality craft roles (checked before ROLE_RULES).
CORPORATE_TITLE = (
    r"\b(software|engineer|ai native|marketplace lead|product manager|data (scientist|engineer|analyst)|"
    r"marketing manager|marketing\b|brand\b|creative\b|it lead|it systems|nutritionist|technician|"
    r"warehouse associate|regional manager|area manager|project manager|retail construction|"
    r"private dining sales|information technology)\b"
)
# Pure management / non-craft — applied only when no FOH/BOH craft role matched.
EXCLUDE_TITLE = (
    r"manager|supervisor|director|cashier|counter attendant|dietary|concession|delivery|driver|"
    r"butcher|cleaner|janitor|housekeep|general application|food service worker - hospital|"
    r"shift lead|team lead|store manager"
)


def classify(title: str) -> str | None:
    """Map a job title to a JobRole, or None if it is not a hospitality craft role we index."""
    t = re.sub(r"[^\w\s/&+'().-]", " ", (title or "").lower())
    t = re.sub(r"\s+", " ", t).strip()
    if not t or re.search(CORPORATE_TITLE, t):
        return None
    for role, pat in ROLE_RULES:
        if re.search(pat, t):
            return role
    if re.search(r"\bnandoca\b", t):
        if re.search(r"front|foh", t):
            return "server"
        if re.search(r"back|boh", t):
            return "line-cook"
    if re.search(r"\bkeyholder\b", t) or re.fullmatch(r"(shift )?supervisor", t):
        return "barista"
    if re.search(r"\bshift lead\b", t):
        return "line-cook"  # QSR floor lead (e.g. Wingstop)
    if re.search(EXCLUDE_TITLE, t):
        return None
    return None


def title_allowed(feed: str, title: str) -> bool:
    """Optional per-feed include/exclude gates (CookUnity corporate skip, Pilot brand roles, …)."""
    t = title or ""
    ex = TITLE_EXCLUDE.get(feed)
    if ex and re.search(ex, t, re.I):
        return False
    inc = TITLE_INCLUDE.get(feed)
    if inc and not re.search(inc, t, re.I):
        return False
    return True


def norm_location(locality: str) -> tuple[str, str | None]:
    loc = clean(locality)
    low = loc.lower()
    if low in GTA_CITY_ALIASES:
        return GTA_CITY_ALIASES[low], None
    if low in TORONTO_DISTRICTS:
        return "Toronto", loc
    return loc, None


def gta_locality(raw: str | None) -> str | None:
    """Return a GTA locality string suitable for norm_location, or None if outside the GTA."""
    if not raw:
        return None
    loc = clean(raw)
    if not loc:
        return None
    # "Toronto - Scarborough", "Edmonton - Gateway"
    if " - " in loc:
        for part in (p.strip() for p in loc.split(" - ")):
            got = gta_locality(part)
            if got:
                return got
        return None
    low = re.sub(r",\s*(on|ontario|canada).*$", "", loc.lower(), flags=re.I).strip()
    low = re.sub(r"\s*\(.*\)$", "", low).strip()
    if low in GTA_CITY_ALIASES or low in GTA_CITIES or low in TORONTO_DISTRICTS:
        # Preserve district casing for neighbourhood; aliases resolved in norm_location.
        if low in GTA_CITY_ALIASES:
            return GTA_CITY_ALIASES[low]
        return re.sub(r",\s*(on|ontario|canada).*$", "", loc, flags=re.I).strip()
    return None


def emp_type(text: str) -> str | None:
    """Map clear FT/PT wording only. Temporary/contract are left for JSON-LD inference from title text."""
    t = (text or "").lower()
    if re.search(r"\bpart[\s-]?time\b", t):
        return "part-time"
    if re.search(r"\bfull[\s-]?time\b", t):
        return "full-time"
    return None


# ---------------------------------------------------------------- Job Bank

def jobbank_list(noc: str) -> list[dict]:
    """Return Job Bank-direct postings from the last 30 days for one NOC near Toronto."""
    items: list[dict] = []
    page = 1
    while True:
        q = urllib.parse.urlencode({
            "fn21": noc, "mid": TORONTO_CITY_ID, "d": RADIUS_KM,
            "fage": "30", "sort": "D", "page": str(page),
        })
        url = f"https://www.jobbank.gc.ca/jobsearch/jobsearch?{q}"
        try:
            body = fetch(url, polite_jobbank=True)
        except Exception as e:  # noqa: BLE001  deep result pages sometimes time out
            log(f"  NOC {noc} page {page}: giving up on this NOC ({e})")
            JOBBANK_ERRORS.append(f"NOC {noc} page {page}: timed out")
            break
        blocks = re.split(r'<article id="article-', body)[1:]
        if not blocks:
            break
        for b in blocks:
            m = re.match(r"(\d+)", b)
            if not m:
                continue
            pid = m.group(1)
            b = b.split("</article>")[0]
            direct = "postedonJB" in b
            title = clean((re.search(r'<span class="noctitle">(.*?)</span>', b, re.S) or [None, ""])[1])
            date = clean((re.search(r'<li class="date">(.*?)</li>', b, re.S) or [None, ""])[1])
            biz = clean((re.search(r'<li class="business">(.*?)</li>', b, re.S) or [None, ""])[1])
            locm = re.search(r'<li class="location">(.*?)</li>', b, re.S)
            loc = clean(re.sub(r'<span class="wb-inv">.*?</span>', "", locm.group(1))) if locm else ""
            sal = re.search(r'<li class="salary">(.*?)</li>', b, re.S)
            sal = clean(sal.group(1)).replace("Salary ", "", 1) if sal else ""
            items.append({"id": pid, "direct": direct, "title": title, "date": date,
                          "business": biz, "location": loc, "salaryText": sal, "noc": noc})
        total = re.search(r'results-count">(\d+)', body)
        total = int(total.group(1)) if total else 0
        log(f"  NOC {noc} page {page}: {len(blocks)} items (total {total})")
        if page * 25 >= total or page >= 40:
            break
        page += 1
    return items


def prop(body: str, name: str) -> str:
    m = re.search(rf'property=["\']{name}["\'][^>]*?(?:content="([^"]*)")?[^>]*>(.*?)</(?:span|p|li|strong)>', body, re.S)
    if not m:
        return ""
    return clean(m.group(1) or m.group(2))


def jobbank_detail(pid: str) -> dict:
    url = f"https://www.jobbank.gc.ca/jobsearch/jobposting/{pid}"
    body = fetch(url, polite_jobbank=True)
    if "property=\"title\"" not in body:
        return {"id": pid, "gone": True}
    d: dict = {"id": pid}
    d["title"] = prop(body, "title")
    posted = re.search(r'property="datePosted"[^>]*>\s*Posted on\s*(.*?)</span>', body, re.S)
    d["datePosted"] = clean(posted.group(1)) if posted else ""
    org = re.search(r'property="hiringOrganization".*?property="name">(.*?)</span>', body, re.S)
    d["employer"] = clean(org.group(1)) if org else ""
    d["street"] = prop(body, "streetAddress")
    d["locality"] = prop(body, "addressLocality")
    d["region"] = prop(body, "addressRegion")
    d["postalCode"] = prop(body, "postalCode")
    mn = re.search(r'property="minValue" content="([\d.]+)"', body)
    mx = re.search(r'property="maxValue" content="([\d.]+)"', body)
    one = re.search(r'property="value" typeof="QuantitativeValue">.*?property="value"? ?content="([\d.]+)"', body, re.S)
    unit = re.search(r'property="unitText"[^>]*>(\w+)<', body)
    d["payMin"] = float(mn.group(1)) if mn else None
    d["payMax"] = float(mx.group(1)) if mx else (d["payMin"])
    if d["payMin"] is None:
        single = re.search(r'property="baseSalary".*?content="CAD"[^>]*>\$</span>\s*<span[^>]*content="([\d.]+)"', body, re.S)
        if single:
            d["payMin"] = d["payMax"] = float(single.group(1))
    d["payUnit"] = unit.group(1).upper() if unit else None
    sal_block = re.search(r'property="baseSalary"(.*?)</li>', body, re.S)
    sb = re.sub(r'<span property="unitText"[^>]*>\w*</span>', "", sal_block.group(1)) if sal_block else ""
    d["salaryText"] = clean(sb.split("<span property='workHours'")[0]).replace("$ ", "$").rstrip(" /") if sal_block else ""
    d["salaryText"] = re.sub(r'^[^$\d]*', "", d["salaryText"])
    wh = re.search(r"property='workHours'>(.*?)</span>", body, re.S)
    d["workHours"] = clean(wh.group(1)) if wh else ""
    et = re.search(r'property="employmentType"[^>]*>(.*?)</li>', body, re.S)
    d["employmentType"] = clean(et.group(1)) if et else ""
    vt = re.search(r'property="validThrough"[^>]*>\s*([\d-]{10})', body)
    d["validThrough"] = vt.group(1) if vt else ""
    desc = re.search(r'<span class="hidden" property="description">(.*?)</span>', body, re.S)
    d["summary"] = clean(desc.group(1)) if desc else ""
    vac = re.search(r'(\d+)\s+vacanc', body)
    d["vacancies"] = int(vac.group(1)) if vac else None
    site = re.search(r'<a[^>]+href="(https?://(?!www\.jobbank|www\.canada|www\.guichet)[^"]+)"[^>]*>\s*(?:<[^>]+>\s*)*(?:Website|Site web)', body, re.S)
    d["employerSite"] = site.group(1) if site else ""
    return d


def parse_jb_date(s: str) -> dt.date | None:
    for fmt in ("%B %d, %Y", "%Y-%m-%d"):
        try:
            return dt.datetime.strptime(s.strip(), fmt).date()
        except ValueError:
            pass
    return None


def ingest_jobbank(quick: bool, offline: bool = False) -> tuple[list[dict], dict]:
    cache = {}
    if os.path.exists(DETAIL_CACHE):
        cache = json.load(open(DETAIL_CACHE))
    listed: dict[str, dict] = {}
    status = {"name": "Job Bank (Government of Canada)", "url": "https://www.jobbank.gc.ca/", "ok": True, "error": ""}
    if offline and os.path.exists(LIST_CACHE):
        listed = json.load(open(LIST_CACHE))
        quick = True
    else:
        try:
            for noc in JOBBANK_NOCS:
                for it in jobbank_list(noc):
                    listed.setdefault(it["id"], it)
        except Exception as e:  # noqa: BLE001
            status.update(ok=False, error=str(e))
            log("Job Bank list failed:", e)
        os.makedirs(STATE_DIR, exist_ok=True)
        json.dump(listed, open(LIST_CACHE, "w"))
    direct = [it for it in listed.values() if it["direct"]]
    log(f"Job Bank: {len(listed)} listed in last 30 days, {len(direct)} posted directly on Job Bank")
    keep = []
    for it in direct:
        role = classify(it["title"])
        if not role:
            continue
        keep.append((it, role))
    log(f"Job Bank: {len(keep)} hospitality-role postings to detail")
    out = []
    fetched = 0
    for i, (it, role) in enumerate(keep):
        pid = it["id"]
        d = cache.get(pid)
        if d is None and not quick:
            try:
                d = jobbank_detail(pid)
                cache[pid] = d
                fetched += 1
            except Exception as e:  # noqa: BLE001
                log(f"  detail failed {pid}: {e}")
                d = None
            if fetched and fetched % 20 == 0:
                os.makedirs(STATE_DIR, exist_ok=True)
                json.dump(cache, open(DETAIL_CACHE, "w"))
                log(f"  details fetched {fetched} ({i + 1}/{len(keep)})")
        if not d or d.get("gone"):
            continue
        job = jobbank_to_job(it, d, role)
        if job:
            out.append(job)
    os.makedirs(STATE_DIR, exist_ok=True)
    json.dump(cache, open(DETAIL_CACHE, "w"))
    status["count"] = len(out)
    if JOBBANK_ERRORS:
        status["error"] = "; ".join(JOBBANK_ERRORS)
    return out, status


def jobbank_to_job(it: dict, d: dict, role: str) -> dict | None:
    posted = parse_jb_date(d.get("datePosted") or it["date"])
    if not posted or (today() - posted).days > MAX_AGE_DAYS:
        return None
    valid = d.get("validThrough") or None
    if valid and dt.date.fromisoformat(valid) < today():
        return None
    locality = d.get("locality") or it["location"].split("(")[0]
    if clean(locality).lower() not in GTA_CITIES:
        return None
    city, hood = norm_location(locality)
    employer = d.get("employer") or it["business"]
    pay = None
    unit_map = {"HOUR": "hour", "YEAR": "year", "WEEK": "week", "MONTH": "month", "DAY": "day"}
    if d.get("payMin") is not None and d.get("payUnit") in unit_map:
        pay = {"min": d["payMin"], "max": d.get("payMax") or d["payMin"], "unit": unit_map[d["payUnit"]],
               "text": d.get("salaryText") or it["salaryText"]}
    return {
        "id": f"jb-{it['id']}",
        "source": "Job Bank",
        "sourceLabel": "Job Bank (Government of Canada), posted directly by the employer",
        "sourceUrl": f"https://www.jobbank.gc.ca/jobsearch/jobposting/{it['id']}",
        "title": (d.get("title") or it["title"]).strip(),
        "role": role,
        "employer": employer,
        "location": {
            "city": city, "neighbourhood": hood, "street": d.get("street") or None,
            "postalCode": d.get("postalCode") or None, "region": "ON",
        },
        "employmentType": emp_type(d.get("employmentType", "")),
        "employmentTypeText": d.get("employmentType") or None,
        "pay": pay,
        "workHours": d.get("workHours") or None,
        "postedDate": posted.isoformat(),
        "validThrough": valid,
        "summary": d.get("summary") or None,
        "vacancies": d.get("vacancies"),
        "employerSite": d.get("employerSite") or None,
    }


# ---------------------------------------------------------------- employer ATS boards
# Each ingest_* function returns a list of jobs and RAISES if the board cannot be read;
# main() turns a raise into a status block so the other sources still publish.

WAGE_RE = re.compile(
    r"\$\s?(\d{2,3}(?:\.\d{1,2})?)\s*(?:-|–|to)\s*\$?\s?(\d{2,3}(?:\.\d{1,2})?)\s*/?\s*(?:per\s*)?(hour|hr|annum|year|yr|month|mo|week|wk|day)\b",
    re.I,
)
WAGE1_RE = re.compile(
    r"\$\s?(\d{2,3}(?:\.\d{1,2})?)\s*/?\s*(?:per\s*)?(?:hour|hr|annum|year|yr|month|mo|week|wk|day)\b",
    re.I,
)
# Explicit CAD salary lines without a unit word, only when clearly yearly (e.g. "$45,000 - $55,000 per year").
SALARY_RANGE_RE = re.compile(
    r"\$\s?(\d{2,3}(?:,\d{3})?(?:\.\d{1,2})?)\s*(?:-|–|to)\s*\$?\s?(\d{2,3}(?:,\d{3})?(?:\.\d{1,2})?)\s*(?:per\s+)?(?:year|annum|yr)\b",
    re.I,
)
SALARY1_RE = re.compile(
    r"\$\s?(\d{2,3}(?:,\d{3})?(?:\.\d{1,2})?)\s*(?:per\s+)?(?:year|annum|yr)\b",
    re.I,
)
UNIT_MAP = {
    "hour": "hour", "hr": "hour",
    "year": "year", "yr": "year", "annum": "year",
    "month": "month", "mo": "month",
    "week": "week", "wk": "week",
    "day": "day",
}


def _money(s: str) -> float:
    return float(s.replace(",", ""))


def parse_pay(desc: str) -> dict | None:
    """Pay only when the posting states an explicit wage/salary; never estimated."""
    if not desc:
        return None
    m = WAGE_RE.search(desc)
    if m:
        unit = UNIT_MAP[m.group(3).lower()]
        pay = {"min": _money(m.group(1)), "max": _money(m.group(2)), "unit": unit, "text": m.group(0).strip()}
    else:
        m = WAGE1_RE.search(desc)
        if m:
            # unit is inside the match; re-parse from the matched text
            um = re.search(r"(hour|hr|annum|year|yr|month|mo|week|wk|day)\b", m.group(0), re.I)
            unit = UNIT_MAP[(um.group(1) if um else "hour").lower()]
            pay = {"min": _money(m.group(1)), "max": _money(m.group(1)), "unit": unit, "text": m.group(0).strip()}
        else:
            m = SALARY_RANGE_RE.search(desc)
            if m:
                pay = {"min": _money(m.group(1)), "max": _money(m.group(2)), "unit": "year", "text": m.group(0).strip()}
            else:
                m = SALARY1_RE.search(desc)
                if not m:
                    return None
                pay = {"min": _money(m.group(1)), "max": _money(m.group(1)), "unit": "year", "text": m.group(0).strip()}
    # Drop implausible hourly figures (and keep yearly/others honest when explicit).
    if pay["unit"] == "hour" and pay["min"] < 10:
        return None
    if pay["unit"] == "year" and pay["min"] < 20_000:
        return None
    low = desc.lower()
    if "inclusive of the anticipated restaurant tip" in low or "plus total estimated tips" in low:
        pay["text"] += " (employer says this includes anticipated tips)"
    elif re.search(r"\+\s*tips|plus tips", low):
        pay["text"] += " + tips"
    return pay


def pay_from_structured(raw) -> dict | None:
    """Pay from schema.org / BambooHR structured salary fields only — never estimated."""
    if not raw:
        return None
    if isinstance(raw, str):
        return parse_pay(raw)
    if not isinstance(raw, dict):
        return None
    unit_raw = (raw.get("unitText") or raw.get("unit") or "").upper()
    unit = {"HOUR": "hour", "YEAR": "year", "WEEK": "week", "MONTH": "month", "DAY": "day"}.get(unit_raw)
    # schema.org MonetaryAmount may nest QuantitativeValue under "value"
    val = raw.get("value")
    if isinstance(val, dict):
        unit_raw = (val.get("unitText") or unit_raw or "").upper()
        unit = {"HOUR": "hour", "YEAR": "year", "WEEK": "week", "MONTH": "month", "DAY": "day"}.get(unit_raw) or unit
        mn = val.get("minValue", val.get("value"))
        mx = val.get("maxValue", mn)
    else:
        mn = raw.get("minValue", raw.get("value", val))
        mx = raw.get("maxValue", mn)
    try:
        if mn is None:
            return None
        mn_f = float(mn)
        mx_f = float(mx if mx is not None else mn)
    except (TypeError, ValueError):
        return None
    if not unit:
        return None
    if unit == "hour" and mn_f < 10:
        return None
    if unit == "year" and mn_f < 20_000:
        return None
    text = f"${mn_f:g}" + (f"–${mx_f:g}" if mx_f != mn_f else "") + f"/{unit}"
    return {"min": mn_f, "max": mx_f, "unit": unit, "text": text}


def pay_from_jobposting(ld: dict, desc: str = "") -> dict | None:
    """Prefer explicit JobPosting baseSalary; fall back to wages stated in the description."""
    return pay_from_structured(ld.get("baseSalary")) or parse_pay(desc)


def ats_job(*, jid, feed, label, url, title, role, employer, city, street=None, postal=None,
            etype=None, pay=None, posted, summary, site) -> dict:
    ct, hood = norm_location(city)
    return {
        "id": jid, "feed": feed, "source": "Employer site", "sourceLabel": label, "sourceUrl": url,
        "title": title, "role": role, "employer": employer,
        "location": {"city": ct, "neighbourhood": hood, "street": street, "postalCode": postal, "region": "ON"},
        "employmentType": emp_type(etype or ""), "employmentTypeText": etype or None,
        "pay": pay, "workHours": None, "postedDate": posted.isoformat(), "validThrough": None,
        "summary": (summary or "")[:600] or None, "vacancies": None, "employerSite": site,
    }


def fresh(posted: dt.date) -> bool:
    return 0 <= (today() - posted).days <= ATS_MAX_AGE_DAYS


def split_venue(title: str, employer: str) -> tuple[str, str]:
    """'Server - JOEY Don Mills' -> ('Server', 'JOEY Don Mills') when the suffix names the venue."""
    if " - " in title:
        head, _, tail = title.rpartition(" - ")
        if employer.split()[0].lower() in tail.lower():
            return head.strip(), tail.strip()
    return title.strip(), employer


def bigleague_brand(title: str, fallback: str) -> tuple[str, str]:
    """Preserve Dear Grain / Dark Horse / Village Juicery from Big League posting titles."""
    brands = (
        ("Dear Grain", r"dear grain"),
        ("Dark Horse", r"dark horse"),
        ("Village Juicery", r"village juic(?:ery|ey)"),
    )
    low = title.lower()
    for name, pat in brands:
        if re.search(pat, low):
            # Drop trailing brand/location segments from the role title when present.
            head = re.split(r"\s+-\s+", title, maxsplit=1)[0].strip()
            head = re.sub(r"\s*[-–—]\s*" + pat + r".*$", "", head, flags=re.I).strip() or title.strip()
            return head, name
    return title.strip(), fallback


_ats_detail_cache: dict | None = None
_ats_detail_dirty = False


def load_ats_detail_cache() -> dict:
    global _ats_detail_cache
    if _ats_detail_cache is None:
        _ats_detail_cache = _load_json(ATS_DETAIL_CACHE, {})
        if not isinstance(_ats_detail_cache, dict):
            _ats_detail_cache = {}
    return _ats_detail_cache


def save_ats_detail_cache() -> None:
    global _ats_detail_dirty
    if not _ats_detail_dirty or _ats_detail_cache is None:
        return
    os.makedirs(STATE_DIR, exist_ok=True)
    with open(ATS_DETAIL_CACHE, "w") as f:
        json.dump(_ats_detail_cache, f, ensure_ascii=False)
    _ats_detail_dirty = False


def cached_fetch(url: str, *, as_json: bool = False) -> str | dict:
    """Fetch an ATS detail URL, reusing scripts/ingest-jobs/state/ats-details.json when present."""
    global _ats_detail_dirty
    cache = load_ats_detail_cache()
    hit = cache.get(url)
    if isinstance(hit, dict) and "body" in hit:
        body = hit["body"]
        return json.loads(body) if as_json else body
    if isinstance(hit, str):
        return json.loads(hit) if as_json else hit
    time.sleep(ATS_DETAIL_DELAY)
    body = fetch(url)
    cache[url] = {"body": body, "fetchedAt": dt.datetime.now(TZ).isoformat(timespec="seconds")}
    _ats_detail_dirty = True
    return json.loads(body) if as_json else body


def extract_jobposting(page: str) -> dict | None:
    for blob in re.findall(r'<script type="application/ld\+json">(.*?)</script>', page, re.S):
        try:
            d = json.loads(blob)
        except json.JSONDecodeError:
            continue
        if isinstance(d, list):
            for item in d:
                if isinstance(item, dict) and (
                    item.get("@type") == "JobPosting"
                    or (isinstance(item.get("@type"), list) and "JobPosting" in item["@type"])
                ):
                    return item
            continue
        if not isinstance(d, dict):
            continue
        if d.get("@type") == "JobPosting" or (
            isinstance(d.get("@type"), list) and "JobPosting" in d["@type"]
        ):
            return d
        # @graph form
        for item in d.get("@graph") or []:
            if isinstance(item, dict) and (
                item.get("@type") == "JobPosting"
                or (isinstance(item.get("@type"), list) and "JobPosting" in item["@type"])
            ):
                return item
    return None


def ld_locality(ld: dict) -> str | None:
    loc = ld.get("jobLocation") or {}
    if isinstance(loc, list):
        loc = loc[0] if loc else {}
    if not isinstance(loc, dict):
        return None
    addr = loc.get("address") or {}
    if isinstance(addr, list):
        addr = addr[0] if addr else {}
    if not isinstance(addr, dict):
        return None
    return gta_locality(addr.get("addressLocality") or "")


def ld_postal(ld: dict) -> str | None:
    loc = ld.get("jobLocation") or {}
    if isinstance(loc, list):
        loc = loc[0] if loc else {}
    if not isinstance(loc, dict):
        return None
    addr = loc.get("address") or {}
    if isinstance(addr, list):
        addr = addr[0] if addr else {}
    if not isinstance(addr, dict):
        return None
    pc = clean(addr.get("postalCode") or "")
    return pc or None


def parse_posted(raw: str | None) -> dt.date | None:
    if not raw:
        return None
    try:
        return dt.date.fromisoformat(str(raw)[:10])
    except ValueError:
        return None


def ingest_workable(acct: str) -> list[dict]:
    employer, site = WORKABLE_ACCOUNTS[acct]
    feed = f"workable:{acct}"
    data = json.loads(fetch(f"https://apply.workable.com/api/v1/widget/accounts/{acct}?details=true"))
    out = []
    for j in data.get("jobs", []):
        city = gta_locality(j.get("city") or "")
        if (j.get("state") or "") not in ("Ontario", "ON") or not city:
            continue
        title = j["title"]
        if not title_allowed(feed, title):
            continue
        role = classify(title)
        if not role:
            continue
        posted = parse_posted(j.get("published_on") or j.get("created_at"))
        if not posted or not fresh(posted):
            continue
        desc = clean(j.get("description"))
        head, venue = split_venue(title, employer)
        out.append(ats_job(
            jid=f"wk-{j['shortcode']}", feed=feed, label=f"{employer} careers site (Workable)",
            url=j.get("url") or j.get("shortlink"), title=head, role=role, employer=venue, city=city,
            etype=j.get("employment_type"), pay=parse_pay(desc), posted=posted, summary=desc, site=site))
    return out


def ingest_greenhouse(board: str) -> list[dict]:
    employer, site = GREENHOUSE_BOARDS[board]
    feed = f"greenhouse:{board}"
    data = json.loads(fetch(f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs?content=true"))
    out = []
    for j in data.get("jobs", []):
        locname = (j.get("location") or {}).get("name") or ""
        m = re.search(r",\s*([A-Za-z .'-]+),\s*(?:ON|Ontario)\b", locname)
        city_raw = m.group(1).strip() if m else (locname.split(",")[0].strip() if "toronto" in locname.lower() or "ontario" in locname.lower() else "")
        if not m and "toronto" in locname.lower():
            city_raw = "Toronto"
        city = gta_locality(city_raw)
        if not city:
            continue
        title = j["title"]
        if not title_allowed(feed, title):
            continue
        role = classify(title)
        if not role:
            continue
        posted = parse_posted(j.get("first_published") or j.get("updated_at"))
        if not posted or not fresh(posted):
            continue
        desc = clean(html.unescape(j.get("content") or ""))
        sm = re.search(r"(\d+[^,]*?(?:St|Ave|Rd|Blvd|Street|Avenue|Road|Drive|Dr)\b[^,]*),", locname)
        pm = re.search(r"\b([A-Z]\d[A-Z]) ?(\d[A-Z]\d)\b", locname)
        venue = locname.split(",")[0].strip() if locname.lower().startswith(employer.lower()) else employer
        head = re.sub(r"\s+-\s+" + re.escape(venue) + r"$", "", title).strip()
        out.append(ats_job(
            jid=f"gh-{j['id']}", feed=feed, label=f"{employer} careers site (Greenhouse)",
            url=j["absolute_url"], title=head, role=role, employer=venue, city=city,
            street=sm.group(1).strip() if sm else None, postal=f"{pm.group(1)} {pm.group(2)}" if pm else None,
            etype=title, pay=parse_pay(desc), posted=posted, summary=desc, site=site))
    return out


def ingest_breezy(co: str) -> list[dict]:
    employer, site = BREEZY_COMPANIES[co]
    feed = f"breezy:{co}"
    data = json.loads(fetch(f"https://{co}.breezy.hr/json"))
    out = []
    for j in data:
        loc = j.get("location") or {}
        city = gta_locality(loc.get("city") or "")
        if (loc.get("country") or {}).get("id") != "CA" or not city:
            continue
        title = j["name"]
        if not title_allowed(feed, title):
            continue
        role = classify(title)
        if not role:
            continue
        posted = parse_posted(j.get("published_date"))
        if not posted or not fresh(posted):
            continue
        desc = ""
        try:  # the employer's own JobPosting markup (published for Google Jobs) carries the description
            page = cached_fetch(j["url"])
            ld = extract_jobposting(page) if isinstance(page, str) else None
            if ld:
                desc = clean(html.unescape(ld.get("description") or ""))
        except Exception as e:  # noqa: BLE001
            log(f"  breezy detail failed {j['url']}: {e}")
        street = ((loc.get("streetAddress") or {}).get("custom") or "")
        sm = re.match(r"(\d+[^,]+)", street)
        type_name = (j.get("type") or {}).get("name") or ""
        out.append(ats_job(
            jid=f"bz-{j['id']}", feed=feed, label=f"{employer} careers site (Breezy HR)",
            url=j["url"], title=title.strip(), role=role, employer=employer, city=city,
            street=sm.group(1).strip() if sm else None, etype=type_name,
            pay=parse_pay(desc), posted=posted, summary=desc, site=site))
    return out


def ingest_bamboohr(slug: str) -> list[dict]:
    """BambooHR public careers list + detail JSON. Open listings are current even when datePosted is old."""
    employer, site = BAMBOOHR_BOARDS[slug]
    feed = f"bamboohr:{slug}"
    data = json.loads(fetch(f"https://{slug}.bamboohr.com/careers/list"))
    out = []
    for j in data.get("result") or []:
        loc = j.get("location") or {}
        city = gta_locality((loc.get("city") if isinstance(loc, dict) else None) or "")
        # Demetres / Wingstop encode location in the title when list city is sparse
        if not city:
            city = gta_locality(j.get("jobOpeningName") or "")
        if not city:
            continue
        title = clean(j.get("jobOpeningName") or "")
        if not title or not title_allowed(feed, title):
            continue
        role = classify(title)
        if not role:
            continue
        detail_url = f"https://{slug}.bamboohr.com/careers/{j['id']}/detail"
        apply_url = f"https://{slug}.bamboohr.com/careers/{j['id']}"
        desc, posted, postal, etype = "", None, None, j.get("employmentStatusLabel") or ""
        try:
            detail = cached_fetch(detail_url, as_json=True)
            jo = (detail.get("result") or {}).get("jobOpening") or {}
            if (jo.get("jobOpeningStatus") or "Open").lower() not in ("open", ""):
                continue
            desc = clean(html.unescape(jo.get("description") or ""))
            posted = parse_posted(jo.get("datePosted"))
            dloc = jo.get("location") or {}
            if isinstance(dloc, dict):
                city = gta_locality(dloc.get("city") or "") or city
                postal = clean(dloc.get("postalCode") or "") or None
                if postal and len(postal) == 6:
                    postal = f"{postal[:3]} {postal[3:]}"
            etype = jo.get("employmentStatusLabel") or jo.get("employmentType") or etype
            pay = pay_from_structured(jo.get("compensation")) or parse_pay(desc)
        except Exception as e:  # noqa: BLE001
            log(f"  bamboohr detail failed {detail_url}: {e}")
            pay = None
        # Still listed as Open on the careers board = currently hiring (talent-pool posts often keep an old datePosted).
        if not posted:
            posted = today()
        elif not fresh(posted):
            continue
        # Prefer venue-flavoured employer for multi-location brands
        emp = employer
        if slug == "demetres" and ":" in title:
            # "Artisan: Demetres Markham" / "Artisan: Scooped by Demetres CityPlace"
            emp = title.split(":", 1)[1].strip() or employer
            title = "Artisan"
        elif slug == "wingcanada":
            # "Milton Crew Member" -> keep title; city already set
            pass
        out.append(ats_job(
            jid=f"bb-{slug}-{j['id']}", feed=feed, label=f"{employer} careers site (BambooHR)",
            url=apply_url, title=title, role=role, employer=emp, city=city, postal=postal,
            etype=etype, pay=pay, posted=posted, summary=desc, site=site))
    return out


def ingest_humi(slug: str) -> list[dict]:
    """Humi ApplyToJobs: sitemap lists job URLs; each page embeds schema.org JobPosting JSON-LD."""
    employer, site = HUMI_BOARDS[slug]
    feed = f"humi:{slug}"
    sitemap = fetch(f"https://{slug}.applytojobs.ca/sitemap")
    urls = []
    for loc in re.findall(r"<loc>(.*?)</loc>", sitemap):
        # job pages are /<department>/<numeric-id>
        if re.search(r"https?://[^/]+\.applytojobs\.ca/[^/]+/\d+/?$", loc):
            urls.append(loc.rstrip("/"))
    out = []
    for url in urls:
        try:
            page = cached_fetch(url)
            ld = extract_jobposting(page if isinstance(page, str) else "")
        except Exception as e:  # noqa: BLE001
            log(f"  humi detail failed {url}: {e}")
            continue
        if not ld:
            continue
        title = clean(ld.get("title") or "")
        city = ld_locality(ld)
        if not title or not city or not title_allowed(feed, title):
            continue
        role = classify(title)
        if not role:
            continue
        posted = parse_posted(ld.get("datePosted"))
        if not posted or not fresh(posted):
            continue
        desc = clean(html.unescape(ld.get("description") or ""))
        emp = employer
        head = title
        if slug == "bigleaguefoodcomany":
            head, emp = bigleague_brand(title, employer)
        org = ld.get("hiringOrganization") or {}
        if slug != "bigleaguefoodcomany" and isinstance(org, dict) and org.get("name"):
            emp = clean(org["name"]) or emp
        etype = ld.get("employmentType")
        if isinstance(etype, list):
            etype = ", ".join(etype)
        out.append(ats_job(
            jid=f"hm-{slug}-{url.rsplit('/', 1)[-1]}", feed=feed,
            label=f"{employer} careers site (Humi)", url=url, title=head, role=role, employer=emp,
            city=city, postal=ld_postal(ld), etype=etype or None,
            pay=pay_from_jobposting(ld, desc), posted=posted, summary=desc, site=site))
    return out


def ingest_jazzhr(slug: str) -> list[dict]:
    """JazzHR apply listing: job links on /apply; each job page embeds JobPosting JSON-LD."""
    employer, site = JAZZHR_BOARDS[slug]
    feed = f"jazzhr:{slug}"
    listing = fetch(f"https://{slug}.applytojob.com/apply")
    urls = sorted(set(re.findall(
        rf'https://{re.escape(slug)}\.applytojob\.com/apply/[A-Za-z0-9]+/[^"\s<>]+', listing)))
    out = []
    for url in urls:
        # Skip non-GTA locations advertised in the slug/path (Brooklyn, Ottawa, …)
        path_low = url.lower()
        if re.search(r"brooklyn|ottawa|new-york|nyc\b", path_low):
            continue
        try:
            page = cached_fetch(url)
            ld = extract_jobposting(page if isinstance(page, str) else "")
        except Exception as e:  # noqa: BLE001
            log(f"  jazzhr detail failed {url}: {e}")
            continue
        if not ld:
            continue
        title = clean(ld.get("title") or "")
        city = ld_locality(ld)
        if not title or not city or not title_allowed(feed, title):
            continue
        # Extra location guard: exclude US / non-GTA localities the path filter missed
        if re.search(r"brooklyn|ottawa|new york|\bny\b", title, re.I):
            continue
        role = classify(title)
        if not role:
            continue
        posted = parse_posted(ld.get("datePosted"))
        if not posted or not fresh(posted):
            continue
        desc = clean(html.unescape(ld.get("description") or ""))
        etype = ld.get("employmentType")
        if isinstance(etype, list):
            etype = ", ".join(etype)
        # JazzHR boards often omit or mix store postals on the same city careers page;
        # keep city-only so one employer does not split into duplicate venue URLs/titles.
        out.append(ats_job(
            jid=f"jz-{slug}-{url.rstrip('/').split('/')[-2]}", feed=feed,
            label=f"{employer} careers site (JazzHR)", url=url, title=title, role=role,
            employer=employer, city=city, postal=None, etype=etype or None,
            pay=pay_from_jobposting(ld, desc), posted=posted, summary=desc, site=site))
    return out


ATS_SOURCES = (
    [(f"workable:{a}", f"{WORKABLE_ACCOUNTS[a][0]} (Workable)", "https://apply.workable.com/", lambda a=a: ingest_workable(a))
     for a in WORKABLE_ACCOUNTS]
    + [(f"greenhouse:{b}", f"{GREENHOUSE_BOARDS[b][0]} (Greenhouse)", "https://boards.greenhouse.io/", lambda b=b: ingest_greenhouse(b))
       for b in GREENHOUSE_BOARDS]
    + [(f"breezy:{c}", f"{BREEZY_COMPANIES[c][0]} (Breezy HR)", f"https://{c}.breezy.hr/", lambda c=c: ingest_breezy(c))
       for c in BREEZY_COMPANIES]
    + [(f"bamboohr:{s}", f"{BAMBOOHR_BOARDS[s][0]} (BambooHR)", f"https://{s}.bamboohr.com/careers/", lambda s=s: ingest_bamboohr(s))
       for s in BAMBOOHR_BOARDS]
    + [(f"humi:{s}", f"{HUMI_BOARDS[s][0]} (Humi)", f"https://{s}.applytojobs.ca/", lambda s=s: ingest_humi(s))
       for s in HUMI_BOARDS]
    + [(f"jazzhr:{s}", f"{JAZZHR_BOARDS[s][0]} (JazzHR)", f"https://{s}.applytojob.com/apply", lambda s=s: ingest_jazzhr(s))
       for s in JAZZHR_BOARDS]
)


def load_previous() -> dict | None:
    try:
        return json.load(open(OUT_PATH))
    except Exception:  # noqa: BLE001
        return None


def run_ats() -> tuple[list[dict], list[dict]]:
    """Run every ATS source independently. A failing source never stops the others."""
    prev = load_previous()
    carry_ok = False
    if prev:
        try:
            age = dt.datetime.now(TZ) - dt.datetime.fromisoformat(prev["generatedAt"])
            carry_ok = age.days < CARRY_OVER_DAYS
        except Exception:  # noqa: BLE001
            pass
    jobs, statuses = [], []
    try:
        for feed, name, url, fn in ATS_SOURCES:
            st = {"name": name, "url": url, "ok": True, "error": "", "feed": feed}
            try:
                got = fn()
            except Exception as e:  # noqa: BLE001
                got = []
                st.update(ok=False, error=str(e)[:200])
                log(f"{name}: FAILED ({e})")
                if carry_ok:
                    got = [j for j in prev.get("jobs", []) if j.get("feed") == feed]
                    st["error"] += f" (carried over {len(got)} postings from the last good run)"
            st["count"] = len(got)
            log(f"{name}: {len(got)} postings")
            jobs += got
            statuses.append(st)
    finally:
        save_ats_detail_cache()
    return jobs, statuses


# ---------------------------------------------------------------- assemble

def dedupe(jobs: list[dict]) -> list[dict]:
    seen = {}
    for j in sorted(jobs, key=lambda x: (x["source"] == "Job Bank", x["postedDate"]), reverse=True):
        key = (slug(j["employer"]), slug(j["title"]), (j["location"].get("postalCode") or j["location"]["city"]).replace(" ", "").lower())
        if key in seen:
            continue
        seen[key] = j
    return list(seen.values())


GENERIC_EMPLOYER = {"restaurant", "employer", "confidential", "cafe", "bar", "kitchen",
                    "hotel", "company", "private", "anonymous", "n/a", "na"}


def is_named_employer(name: str) -> bool:
    n = re.sub(r"[^a-z/ ]", "", (name or "").lower()).strip()
    return len(n) >= 3 and n not in GENERIC_EMPLOYER


def build_venues(jobs: list[dict]) -> list[dict]:
    venues: dict[str, dict] = {}
    for j in jobs:
        loc = j["location"]
        if not is_named_employer(j["employer"]):
            j["venueId"] = None  # employer did not publish an identifiable name
            continue
        place = loc.get("postalCode") or loc.get("neighbourhood") or loc["city"]
        vid = slug(f"{j['employer']}-{place}")
        j["venueId"] = vid
        v = venues.setdefault(vid, {
            "id": vid, "name": j["employer"],
            "location": {"city": loc["city"], "neighbourhood": loc.get("neighbourhood"),
                          "street": loc.get("street"), "postalCode": loc.get("postalCode")},
            "officialSite": j.get("employerSite"),
            "sources": [], "jobCount": 0,
        })
        v["jobCount"] += 1
        if j.get("employerSite") and not v.get("officialSite"):
            v["officialSite"] = j["employerSite"]
        if j["source"] not in v["sources"]:
            v["sources"].append(j["source"])
    return sorted(venues.values(), key=lambda v: v["name"].lower())


def _load_json(path: str, default):
    try:
        with open(path) as f:
            return json.load(f)
    except Exception:  # noqa: BLE001
        return default


def update_archives(jobs: list[dict], venues: list[dict], generated_at: str) -> None:
    """Append every ingested job/venue and remember role-city landings so retired URLs keep resolving."""
    today = dt.datetime.now(TZ).date().isoformat()
    yesterday = (dt.datetime.now(TZ).date() - dt.timedelta(days=1)).isoformat()

    prev = load_previous()
    prev_jobs = {j["id"]: j for j in (prev or {}).get("jobs", [])}
    prev_venues = {v["id"]: v for v in (prev or {}).get("venues", [])}
    live_job_ids = {j["id"] for j in jobs}
    live_venue_ids = {v["id"] for v in venues}

    # --- jobs archive: upsert live rows; keep retired rows (mark closed if needed) ---
    jarch = _load_json(JOBS_ARCHIVE, {"jobs": {}})
    stored = jarch.get("jobs") or {}
    if isinstance(stored, list):  # tolerate older shape
        stored = {j["id"]: j for j in stored}
    for j in jobs:
        stored[j["id"]] = j
    for jid, old in prev_jobs.items():
        if jid in live_job_ids:
            continue
        row = dict(stored.get(jid) or old)
        vt = row.get("validThrough")
        if not vt or vt >= today:
            row["validThrough"] = yesterday
        stored[jid] = row
    jarch = {"updatedAt": generated_at, "jobs": dict(sorted(stored.items()))}
    with open(JOBS_ARCHIVE, "w") as f:
        json.dump(jarch, f, indent=1, ensure_ascii=False)
        f.write("\n")
    log(f"jobs-archive: {len(stored)} jobs ({len(stored) - len(live_job_ids)} retired) -> {JOBS_ARCHIVE}")

    # --- venues archive: retire venues that left the live feed ---
    varch = _load_json(VENUES_ARCHIVE, {"venues": {}})
    vstored = varch.get("venues") or {}
    if isinstance(vstored, list):
        vstored = {v["id"]: v for v in vstored}
    for vid in list(vstored):
        if vid in live_venue_ids:
            del vstored[vid]  # live again
    for vid, old in prev_venues.items():
        if vid in live_venue_ids:
            continue
        row = dict(vstored.get(vid) or old)
        row["jobCount"] = 0
        row["archived"] = True
        vstored[vid] = row
    varch = {"updatedAt": generated_at, "venues": dict(sorted(vstored.items()))}
    with open(VENUES_ARCHIVE, "w") as f:
        json.dump(varch, f, indent=1, ensure_ascii=False)
        f.write("\n")
    log(f"venues-archive: {len(vstored)} retired venues -> {VENUES_ARCHIVE}")

    # --- landings archive: remember role-city pages that hit the indexing floor ---
    larch = _load_json(LANDINGS_ARCHIVE, {"landings": []})
    by_slug = {l["slug"]: l for l in larch.get("landings") or [] if l.get("slug")}
    counts: dict[tuple[str, str], int] = {}
    for j in jobs:
        key = (j["role"], j["location"]["city"])
        counts[key] = counts.get(key, 0) + 1
    for (role, city), n in counts.items():
        if n < MIN_LANDING_JOBS:
            continue
        landing_slug = f"{role}-in-{slug(city)}"
        by_slug[landing_slug] = {"slug": landing_slug, "kind": "role-city", "role": role, "city": city}
    landings = sorted(by_slug.values(), key=lambda x: x["slug"])
    with open(LANDINGS_ARCHIVE, "w") as f:
        json.dump({"updatedAt": generated_at, "landings": landings}, f, indent=1, ensure_ascii=False)
        f.write("\n")
    log(f"landings-archive: {len(landings)} role-city landings -> {LANDINGS_ARCHIVE}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--quick", action="store_true", help="skip fetching uncached Job Bank detail pages")
    ap.add_argument("--offline", action="store_true", help="no Job Bank requests: rebuild from the last saved list + detail cache")
    args = ap.parse_args()
    jobs, statuses = [], []
    try:
        jb, s = ingest_jobbank(args.quick, args.offline)
    except Exception as e:  # noqa: BLE001  Job Bank down must not stop the ATS sources
        log("Job Bank FAILED:", e)
        jb, s = [], {"name": "Job Bank (Government of Canada)", "url": "https://www.jobbank.gc.ca/", "ok": False, "error": str(e)[:200], "count": 0}
    jobs += jb
    statuses.append(s)
    ats, ats_statuses = run_ats()
    jobs += ats
    statuses += ats_statuses
    jobs = dedupe(jobs)
    jobs.sort(key=lambda j: (j["postedDate"], j["id"]), reverse=True)
    venues = build_venues(jobs)
    generated_at = dt.datetime.now(TZ).isoformat(timespec="seconds")
    out = {
        "generatedAt": generated_at,
        "maxAgeDays": MAX_AGE_DAYS,
        "sources": statuses,
        "jobs": jobs,
        "venues": venues,
    }
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    log(f"Wrote {len(jobs)} jobs, {len(venues)} venues -> {OUT_PATH}")
    update_archives(jobs, venues, generated_at)


if __name__ == "__main__":
    main()
