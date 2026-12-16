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
      - Workable public job-widget API (apply.workable.com): JOEY, LOCAL
      - Greenhouse Job Board API (boards-api.greenhouse.io; documented as public
        and unauthenticated, built for careers pages): Soho House
      - Breezy HR public JSON feed + JobPosting markup the employer publishes
        for Google Jobs: The Monocle Cafe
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
# Role-city landings are built when a combo has at least this many open jobs (keep in sync with lib/site.ts).
MIN_LANDING_JOBS = 3

UA = "86listIngest/0.1 (+https://86list.ca/; job-board preview)"
TZ = ZoneInfo("America/Toronto")
MAX_AGE_DAYS = 30            # Job Bank postings
ATS_MAX_AGE_DAYS = 180       # employer boards only list open postings; cap very old ones
CARRY_OVER_DAYS = 3
JOBBANK_DELAY = 5.2  # robots.txt Crawl-delay: 5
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
}
GREENHOUSE_BOARDS = {
    # board token: (display employer, official site)
    "sohohouseco": ("Soho House", "https://www.sohohouse.com/"),
}
BREEZY_COMPANIES = {
    # subdomain: (display employer, official site)
    "monocle": ("The Monocle Café", "https://monocle.com/"),
}

GTA_CITIES = {
    "toronto", "scarborough", "etobicoke", "north york", "east york", "york",
    "mississauga", "brampton", "caledon", "markham", "vaughan", "concord",
    "woodbridge", "maple", "thornhill", "richmond hill", "aurora", "newmarket",
    "king city", "stouffville", "whitchurch-stouffville", "oakville", "burlington",
    "milton", "halton hills", "georgetown", "pickering", "ajax", "whitby",
    "oshawa", "uxbridge", "bolton", "unionville", "east gwillimbury",
}
TORONTO_DISTRICTS = {"scarborough", "etobicoke", "north york", "east york", "york"}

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
    ("bartender", r"bartender|barback|bar back|mixologist"),
    ("host", r"\bhost|hostess|ma[iî]tre d"),
    ("server", r"\bserver|waiter|waitress|sommelier|busser|bus person|food runner|captain"),
    ("barista", r"\bbarista"),
    ("chef", r"\bchef|sous|chef de partie|de cuisine"),
    ("prep-cook", r"prep(aration)? cook|assistant cook|cook helper|cook's helper|cook assistant|commis"),
    ("line-cook", r"\bcook\b|line cook|grill|pizzaiolo|pizza maker|tandoor|sushi"),
]
EXCLUDE_TITLE = r"manager|supervisor|director|cashier|counter attendant|dietary|concession|delivery|driver|baker|butcher|cleaner|janitor|housekeep|general application|food service worker - hospital"


def classify(title: str) -> str | None:
    t = title.lower()
    if re.search(EXCLUDE_TITLE, t):
        return None
    for role, pat in ROLE_RULES:
        if re.search(pat, t):
            return role
    return None


def norm_location(locality: str) -> tuple[str, str | None]:
    loc = clean(locality)
    low = loc.lower()
    if low in TORONTO_DISTRICTS:
        return "Toronto", loc
    return loc, None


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


def ingest_workable(acct: str) -> list[dict]:
    employer, site = WORKABLE_ACCOUNTS[acct]
    data = json.loads(fetch(f"https://apply.workable.com/api/v1/widget/accounts/{acct}?details=true"))
    out = []
    for j in data.get("jobs", []):
        if (j.get("state") or "") not in ("Ontario", "ON") or (j.get("city") or "").lower() not in GTA_CITIES:
            continue
        role = classify(j["title"])
        if not role:
            continue
        try:
            posted = dt.date.fromisoformat((j.get("published_on") or j.get("created_at"))[:10])
        except (TypeError, ValueError):
            continue
        if not fresh(posted):
            continue
        desc = clean(j.get("description"))
        head, venue = split_venue(j["title"], employer)
        out.append(ats_job(
            jid=f"wk-{j['shortcode']}", feed=f"workable:{acct}", label=f"{employer} careers site (Workable)",
            url=j.get("url") or j.get("shortlink"), title=head, role=role, employer=venue, city=j.get("city"),
            etype=j.get("employment_type"), pay=parse_pay(desc), posted=posted, summary=desc, site=site))
    return out


def ingest_greenhouse(board: str) -> list[dict]:
    employer, site = GREENHOUSE_BOARDS[board]
    data = json.loads(fetch(f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs?content=true"))
    out = []
    for j in data.get("jobs", []):
        locname = (j.get("location") or {}).get("name") or ""
        m = re.search(r",\s*([A-Za-z .'-]+),\s*(?:ON|Ontario)\b", locname)
        city = (m.group(1).strip() if m else ("Toronto" if "toronto" in locname.lower() else ""))
        if city.lower() not in GTA_CITIES:
            continue
        role = classify(j["title"])
        if not role:
            continue
        try:
            posted = dt.date.fromisoformat((j.get("first_published") or j.get("updated_at"))[:10])
        except (TypeError, ValueError):
            continue
        if not fresh(posted):
            continue
        desc = clean(html.unescape(j.get("content") or ""))
        sm = re.search(r"(\d+[^,]*?(?:St|Ave|Rd|Blvd|Street|Avenue|Road|Drive|Dr)\b[^,]*),", locname)
        pm = re.search(r"\b([A-Z]\d[A-Z]) ?(\d[A-Z]\d)\b", locname)
        venue = locname.split(",")[0].strip() if locname.lower().startswith(employer.lower()) else employer
        head = re.sub(r"\s+-\s+" + re.escape(venue) + r"$", "", j["title"]).strip()
        out.append(ats_job(
            jid=f"gh-{j['id']}", feed=f"greenhouse:{board}", label=f"{employer} careers site (Greenhouse)",
            url=j["absolute_url"], title=head, role=role, employer=venue, city=city,
            street=sm.group(1).strip() if sm else None, postal=f"{pm.group(1)} {pm.group(2)}" if pm else None,
            etype=j["title"], pay=parse_pay(desc), posted=posted, summary=desc, site=site))
    return out


def ingest_breezy(co: str) -> list[dict]:
    employer, site = BREEZY_COMPANIES[co]
    data = json.loads(fetch(f"https://{co}.breezy.hr/json"))
    out = []
    for j in data:
        loc = j.get("location") or {}
        city = loc.get("city") or ""
        if (loc.get("country") or {}).get("id") != "CA" or city.lower() not in GTA_CITIES:
            continue
        role = classify(j["name"])
        if not role:
            continue
        posted = dt.date.fromisoformat(j["published_date"][:10])
        if not fresh(posted):
            continue
        desc, ld_posted = "", None
        try:  # the employer's own JobPosting markup (published for Google Jobs) carries the description
            page = fetch(j["url"])
            for blob in re.findall(r'<script type="application/ld\+json">(.*?)</script>', page, re.S):
                d = json.loads(blob)
                if d.get("@type") == "JobPosting":
                    desc = clean(html.unescape(d.get("description") or ""))
        except Exception as e:  # noqa: BLE001
            log(f"  breezy detail failed {j['url']}: {e}")
        street = ((loc.get("streetAddress") or {}).get("custom") or "")
        sm = re.match(r"(\d+[^,]+)", street)
        type_name = (j.get("type") or {}).get("name") or ""
        out.append(ats_job(
            jid=f"bz-{j['id']}", feed=f"breezy:{co}", label=f"{employer} careers site (Breezy HR)",
            url=j["url"], title=j["name"].strip(), role=role, employer=employer, city=city,
            street=sm.group(1).strip() if sm else None, etype=type_name,
            pay=parse_pay(desc), posted=posted, summary=desc, site=site))
    return out


ATS_SOURCES = (
    [(f"workable:{a}", f"{WORKABLE_ACCOUNTS[a][0]} (Workable)", "https://apply.workable.com/", lambda a=a: ingest_workable(a))
     for a in WORKABLE_ACCOUNTS]
    + [(f"greenhouse:{b}", f"{GREENHOUSE_BOARDS[b][0]} (Greenhouse)", "https://boards.greenhouse.io/", lambda b=b: ingest_greenhouse(b))
       for b in GREENHOUSE_BOARDS]
    + [(f"breezy:{c}", f"{BREEZY_COMPANIES[c][0]} (Breezy HR)", f"https://{c}.breezy.hr/", lambda c=c: ingest_breezy(c))
       for c in BREEZY_COMPANIES]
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
