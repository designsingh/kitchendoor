#!/usr/bin/env python3
"""Kitchen Door job ingestion.

Pulls REAL, current GTA hospitality job postings from legitimate public sources
and writes lib/generated/jobs.json, which the Next.js app reads at build time.

Sources
  * Government of Canada Job Bank (jobbank.gc.ca) search + posting pages.
    robots.txt allows all agents with Crawl-delay: 5, so every request to
    Job Bank waits >= 5 s. Only postings the employer published directly on
    Job Bank ("Posted on Job Bank") are kept; postings Job Bank mirrors from
    third-party boards (Indeed, Talent.com, ZipRecruiter, ...) are skipped.
  * Workable public job-widget API (apply.workable.com; robots.txt allows all)
    for hospitality employers that use Workable (e.g. JOEY Restaurants).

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
STATE_DIR = os.path.join(os.path.dirname(__file__), "state")
DETAIL_CACHE = os.path.join(STATE_DIR, "jobbank-details.json")
LIST_CACHE = os.path.join(STATE_DIR, "jobbank-list.json")

UA = "KitchenDoorIngest/0.1 (+https://designsingh.github.io/kitchendoor/; job-board preview)"
TZ = ZoneInfo("America/Toronto")
MAX_AGE_DAYS = 30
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
    ("bartender", r"bartender|barback|bar back|mixologist"),
    ("host", r"\bhost|hostess|ma[iî]tre d"),
    ("server", r"\bserver|waiter|waitress|sommelier|busser|bus person|food runner|captain"),
    ("chef", r"\bchef|sous|chef de partie|de cuisine"),
    ("prep-cook", r"prep(aration)? cook|assistant cook|cook helper|cook's helper|cook assistant|commis"),
    ("line-cook", r"\bcook\b|line cook|grill|pizzaiolo|pizza maker|tandoor|sushi"),
]
EXCLUDE_TITLE = r"manager|supervisor|director|barista|cashier|counter attendant|dietary|concession|delivery|driver|baker|butcher|cleaner|janitor|housekeep|general application|food service worker - hospital"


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
    t = (text or "").lower()
    if "part time" in t or "part-time" in t:
        return "part-time"
    if "full time" in t or "full-time" in t:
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


# ---------------------------------------------------------------- Workable

WAGE_RE = re.compile(r"\$\s?(\d{2,3}(?:\.\d{1,2})?)\s*(?:-|–|to)\s*\$?\s?(\d{2,3}(?:\.\d{1,2})?)\s*/?\s*(?:per\s*)?(hour|hr)", re.I)


def ingest_workable() -> tuple[list[dict], dict]:
    out = []
    status = {"name": "Employer careers sites via Workable (JOEY Restaurants)", "url": "https://apply.workable.com/", "ok": True, "error": ""}
    for acct, (employer, site) in WORKABLE_ACCOUNTS.items():
        try:
            data = json.loads(fetch(f"https://apply.workable.com/api/v1/widget/accounts/{acct}?details=true"))
        except Exception as e:  # noqa: BLE001
            status.update(ok=False, error=f"{acct}: {e}")
            continue
        for j in data.get("jobs", []):
            if (j.get("state") or "") not in ("Ontario", "ON"):
                continue
            if (j.get("city") or "").lower() not in GTA_CITIES:
                continue
            role = classify(j["title"])
            if not role:
                continue
            posted = dt.date.fromisoformat(j.get("published_on") or j.get("created_at"))
            if (today() - posted).days > MAX_AGE_DAYS:
                continue
            desc = clean(j.get("description"))
            m = WAGE_RE.search(desc)
            pay = None
            if m:
                pay = {"min": float(m.group(1)), "max": float(m.group(2)), "unit": "hour", "text": m.group(0)}
                if "inclusive of the anticipated restaurant tip" in desc.lower():
                    pay["text"] += " (employer says this includes anticipated tips)"
            loc_name = j["title"].split(" - ")[-1].strip() if " - " in j["title"] else None
            city, hood = norm_location(j.get("city") or "")
            out.append({
                "id": f"wk-{j['shortcode']}",
                "source": "Employer site",
                "sourceLabel": f"{employer} careers site (Workable)",
                "sourceUrl": j.get("url") or j.get("shortlink"),
                "title": j["title"],
                "role": role,
                "employer": loc_name if loc_name and employer.split()[0].lower() in loc_name.lower() else employer,
                "location": {"city": city, "neighbourhood": hood, "street": None, "postalCode": None, "region": "ON"},
                "employmentType": emp_type(j.get("employment_type") or ""),
                "employmentTypeText": j.get("employment_type") or None,
                "pay": pay,
                "workHours": None,
                "postedDate": posted.isoformat(),
                "validThrough": None,
                "summary": desc[:600] or None,
                "vacancies": None,
                "employerSite": site,
            })
    status["count"] = len(out)
    return out, status


# ---------------------------------------------------------------- assemble

def dedupe(jobs: list[dict]) -> list[dict]:
    seen = {}
    for j in sorted(jobs, key=lambda x: x["postedDate"], reverse=True):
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--quick", action="store_true", help="skip fetching uncached Job Bank detail pages")
    ap.add_argument("--offline", action="store_true", help="no Job Bank requests: rebuild from the last saved list + detail cache")
    args = ap.parse_args()
    jobs, statuses = [], []
    jb, s = ingest_jobbank(args.quick, args.offline)
    jobs += jb
    statuses.append(s)
    wk, s = ingest_workable()
    jobs += wk
    statuses.append(s)
    jobs = dedupe(jobs)
    jobs.sort(key=lambda j: (j["postedDate"], j["id"]), reverse=True)
    venues = build_venues(jobs)
    out = {
        "generatedAt": dt.datetime.now(TZ).isoformat(timespec="seconds"),
        "maxAgeDays": MAX_AGE_DAYS,
        "sources": statuses,
        "jobs": jobs,
        "venues": venues,
    }
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    log(f"Wrote {len(jobs)} jobs, {len(venues)} venues -> {OUT_PATH}")


if __name__ == "__main__":
    main()
