#!/usr/bin/env python3
"""86list directory ingest: City of Toronto DineSafe (Toronto Public Health food premises inspections).

Source:   https://open.toronto.ca/dataset/dinesafe/  (package id "dinesafe", refreshed daily by the City)
Licence:  Open Government Licence - Toronto. Required attribution if no specific statement is given:
          "Contains information licensed under the Open Government Licence - Toronto."
          (we also link the licence and name Toronto Public Health). Phone numbers and coordinates are not kept.

What it does
  1. Downloads the current DineSafe CSV (fail soft: any problem keeps the last good output and exits 0).
  2. Works out each establishment's type. The live feed no longer carries "Establishment Type", so it is
     joined from the City's historical DineSafe file by legacy establishment id (types.json, built once with
     --rebuild-types, committed) and, for places opened since, by exact name+address, then by name keywords.
  3. Keeps hospitality-relevant places only (restaurants, take-out, cafes, bars, bakeries, banquet halls,
     caterers, food-court vendors, food trucks, private clubs, ice cream shops). Drops schools, child care,
     hospitals, care homes, grocery/convenience, food plants, institutions, community meal programs.
  4. Groups rows into inspections (one per establishment per date) with infraction summaries.
  5. Writes data/dinesafe/directory.json (gitignored; consumed by scripts/build-directory.mjs).

Usage
  python3 scripts/ingest-dinesafe/ingest.py                 # normal daily run
  python3 scripts/ingest-dinesafe/ingest.py --rebuild-types # refresh types.json from the historical zip
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import zipfile
from collections import Counter, defaultdict
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT_DIR = os.path.join(ROOT, "data", "dinesafe")
OUT_PATH = os.path.join(OUT_DIR, "directory.json")
TYPES_PATH = os.path.join(HERE, "types.json")
STATE_DIR = os.path.join(HERE, "state")
TZ = ZoneInfo("America/Toronto")

CKAN = "https://ckan0.cf.opendata.inter.prod-toronto.ca"
PACKAGE_URL = f"{CKAN}/api/3/action/package_show?id=dinesafe"
UA = "86listIngest/0.2 (+https://86list.ca/)"
DATASET_PAGE = "https://open.toronto.ca/dataset/dinesafe/"
LICENCE_URL = "https://www.toronto.ca/city-government/data-research-maps/open-data/open-data-licence/"

# historical DineSafe "Establishment Type" -> (kind, label). Anything not listed is dropped.
KEEP_TYPES = {
    "Restaurant": ("restaurant", "Restaurant"),
    "Food Take Out": ("takeout", "Take-out"),
    "Bakery": ("bakery", "Bakery"),
    "Bake Shop": ("bakery", "Bakery"),
    "Cocktail Bar / Beverage Room": ("bar", "Bar / pub"),
    "Banquet Facility": ("banquet", "Banquet hall"),
    "Food Caterer": ("caterer", "Caterer"),
    "Food Court Vendor": ("foodcourt", "Food court"),
    "Private Club": ("club", "Private club"),
    "Ice Cream / Yogurt Vendors": ("icecream", "Ice cream / yogurt"),
    "Mobile Food Preparation Premises": ("truck", "Food truck"),
    "Chartered Cruise Boats": ("boat", "Cruise boat"),
}
CAFE_RE = re.compile(r"caf[eé]|coffee|espresso|roast(er|ery)|tea ?(house|room|shop)|bubble tea|boba", re.I)

# name rules for places the historical file doesn't know (opened since 2023)
STRONG_NEG = re.compile(
    r"school|academy|day ?care|child ?care|children|kids|montessori|nursery|\bhospital\b|retirement|residence|nursing|\blodge\b|"
    r"\bmanor\b|church|temple|mosque|synagogue|universit|college|supermarket|super ?market|shoppers|loblaws|no ?frills|food basics|"
    r"freshco|sobeys|walmart|costco|farm boy|real canadian|metro inc|grocery|groceries|pharmacy|rexall|convenience|variety|"
    r"\besso\b|petro-?canada|\bshell\b|7[- ]?eleven|circle k|aisle 24|dollarama|seniors|long[- ]term|nutrition|snp\b|"
    r"equipment|processing|manufactur|packag|wholesale|distribut|butcher|\bmeats?\b|fish market|produce|fruit|foodland|"
    r"community (kitchen|meal|food)|food bank|shelter|\bsociety\b|homes first|school board|tdsb|tcdsb|summer camp|"
    r"\bcamp\b|learning|early years|ontario early|lcbo|liquor|cannabis|smoke|vape|bazaa?r|\bmart\b|dispensary|"
    r"salon|beauty|\bnails?\b|\bspa\b|barber|shears|lifestyle|corporation|clinic|dental|fitness|\bgym\b",
    re.I,
)
WEAK_NEG = re.compile(r"\bmarket\b|centre|center|\bcare\b|health|\bltd\b|\binc\b|\bcorp\b|foods?\b|international", re.I)
POS = [
    ("truck", re.compile(r"food truck|\btruck\b", re.I)),
    ("bar", re.compile(
        r"(?<!rice )(?<!salad )(?<!juice )(?<!sushi )(?<!poke )(?<!noodle )(?<!coffee )(?<!snack )(?<!dessert )(?<!chocolate )(?<!pantry )(?<!taco )\bbar\b|"
        r"\bpub\b|tavern|brewery|brewing|brew ?pub|taproom|lounge|nightclub|night club|cocktail|speakeasy|saloon", re.I)),
    ("bakery", re.compile(r"bakery|bake shop|bakeshop|patisserie|pâtisserie|donut|doughnut|bagel|pastry|bread|cake", re.I)),
    ("icecream", re.compile(r"ice cream|gelato|frozen yogurt|froyo|creamery|softee|soft serve", re.I)),
    ("caterer", re.compile(r"cater", re.I)),
    ("banquet", re.compile(r"banquet|event hall|convention", re.I)),
    ("restaurant", re.compile(
        r"restaurant|resto\b|bistro|kitchen|grill|steak|pizza|pizzeria|sushi|ramen|noodle|pho\b|thai|curry|tandoor|tikka|biryani|roti|"
        r"dim sum|hot ?pot|shawarma|falafel|kebab|burger|chicken|wings|taco|burrito|bbq|eatery|diner|trattoria|osteria|cantina|dumpling|"
        r"poke|cuisine|house\b|deli\b|sandwich|subway|shack|smokehouse|tapas|izakaya|brasserie|omakase|buffet|yakitori|momo|doner|"
        r"souvlaki|gyro|jerk|patty|patties|mandi|halal|poutine|fish ?(&|and) ?chips|salad|wrap|bowl", re.I)),
]
LABELS = dict(restaurant="Restaurant", bar="Bar / pub", bakery="Bakery", icecream="Ice cream / yogurt", caterer="Caterer", banquet="Banquet hall", truck="Food truck")


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def curl(url: str, dest: str | None = None, timeout=180) -> bytes:
    cmd = ["curl", "-sS", "-L", "--fail", "-m", str(timeout), "-A", UA, url]
    if dest:
        cmd += ["-o", dest]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(f"curl {url}: rc={r.returncode} {r.stderr.decode()[:200]}")
    return r.stdout


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def split_address(raw: str):
    """'1871 O'Connor Dr None M4A 1X1' / '2950 Birchmount Rd Unit-7A M1W 3G5' -> (street, unit|None, postal|None)."""
    raw = re.sub(r"\s+", " ", raw or "").strip()
    postal = None
    m = re.search(r"\b([A-Z]\d[A-Z]) ?(\d[A-Z]\d)$", raw, re.I)
    if m:
        postal = f"{m.group(1).upper()} {m.group(2).upper()}"
        raw = raw[: m.start()].strip()
    toks = raw.split(" ")
    unit = None
    if toks and toks[-1].lower() == "none":
        toks.pop()
    elif len(toks) >= 3:
        last = toks[-1]
        if re.match(r"(?i)^(unit|flr|bldg|rm|suite|ste)-", last) or (re.match(r"^\d+[A-Za-z]?$", last) and not re.search(r"\d", toks[-2])):
            unit = re.sub(r"(?i)^(unit|flr|bldg|rm|suite|ste)-", lambda x: x.group(1).capitalize() + " ", last)
            toks.pop()
    street = " ".join(toks).replace(",", "").strip()
    street = re.sub(r"\s+", " ", street)
    if street.isupper():
        street = smart_title(street)
    return street, unit, postal


SMALL = {"and", "of", "the", "at", "in", "on", "de", "la", "du", "des", "le"}


def smart_title(s: str) -> str:
    out = []
    for i, w in enumerate(s.lower().split(" ")):
        if re.match(r"^\d+(st|nd|rd|th)$", w) or re.match(r"^\d+[a-z]?$", w):
            out.append(w.upper() if re.match(r"^\d+[a-z]$", w) else w)
        elif w in SMALL and i:
            out.append(w)
        elif re.match(r"^(ne|nw|se|sw|e|w|n|s)$", w) and len(out) > 1:
            out.append(w.upper())
        else:
            out.append("-".join(p.capitalize() for p in w.split("-")))
    return " ".join(out)


def fix_name(name: str) -> str:
    name = re.sub(r"\s+", " ", (name or "").strip())
    if name.isupper() and len(name) > 3:
        name = smart_title(name)
    return name


def fix_infraction(text: str) -> str:
    t = re.sub(r"\s+", " ", (text or "").strip())
    sec = ""
    m = re.search(r"\s*-\s*sec\.?\s*(.+)$", t, re.I)
    if m:
        sec = m.group(1).strip().rstrip(".")
        t = t[: m.start()].strip()
    if t.isupper():
        t = t.lower()
    t = t[:1].upper() + t[1:]
    t = re.sub(r"\bp\.p\.m\.?", "p.p.m.", t, flags=re.I)
    return f"{t} (Sec. {sec})" if sec else t


def rebuild_types():
    """Download the City's historical DineSafe zip and write the id -> type lookup (committed)."""
    os.makedirs(STATE_DIR, exist_ok=True)
    pkg = json.loads(curl(PACKAGE_URL))["result"]
    res = next(r for r in pkg["resources"] if "Historical" in r["name"])
    z = os.path.join(STATE_DIR, "dinesafe-historical.zip")
    curl(res["url"], z)
    by_id: dict[str, str] = {}
    by_key: dict[str, str] = {}
    with zipfile.ZipFile(z) as zf:
        for n in sorted(x for x in zf.namelist() if x.endswith(".csv")):
            for r in csv.DictReader(io.TextIOWrapper(zf.open(n), encoding="utf-8", errors="replace")):
                t = r["Establishment Type"].strip()
                by_id[r["Establishment ID"].strip()] = t
                addr = re.sub(r"\s+", " ", r["Establishment Address"]).strip()
                by_key[norm(r["Establishment Name"]) + "|" + norm(addr)] = t
    tlist = sorted(set(by_id.values()) | set(by_key.values()))
    ti = {t: i for i, t in enumerate(tlist)}
    out = {"types": tlist, "byId": {k: ti[v] for k, v in by_id.items()}, "byKey": {k: ti[v] for k, v in by_key.items()}}
    with open(TYPES_PATH, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    log(f"types.json: {len(by_id)} ids, {len(by_key)} name+address keys, {len(tlist)} types")


def classify_by_name(name: str):
    """(kind, label) or None to drop, or ('other', 'Food business') when no signal either way."""
    if STRONG_NEG.search(name):
        return None
    for kind, rx in POS:
        if rx.search(name):
            if kind in ("restaurant", "bar") and CAFE_RE.search(name) and not re.search(r"pub\b|tavern|brew|taproom|lounge|cocktail", name, re.I):
                return ("cafe", "Café")
            return (kind, LABELS[kind])
    if CAFE_RE.search(name):
        return ("cafe", "Café")
    if WEAK_NEG.search(name):
        return None
    return ("other", "Food business")


def load_types():
    with open(TYPES_PATH) as f:
        t = json.load(f)
    tl = t["types"]
    return {k: tl[v] for k, v in t["byId"].items()}, {k: tl[v] for k, v in t["byKey"].items()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rebuild-types", action="store_true")
    ap.add_argument("--csv", help="use a local DineSafe CSV instead of downloading (testing)")
    args = ap.parse_args()
    if args.rebuild_types:
        rebuild_types()
        return

    try:
        by_id, by_key = load_types()
        os.makedirs(STATE_DIR, exist_ok=True)
        if args.csv:
            path, meta = args.csv, {}
        else:
            pkg = json.loads(curl(PACKAGE_URL, timeout=60))["result"]
            lic = pkg.get("license_id")
            if lic != "open-government-licence-toronto":
                raise RuntimeError(f"unexpected licence on dataset: {lic!r}; refusing to ingest")
            res = next(r for r in pkg["resources"] if r["format"] == "CSV" and r["name"] == "Dinesafe.csv")
            path = os.path.join(STATE_DIR, "dinesafe.csv")
            curl(res["url"], path)
            meta = {"lastRefreshed": pkg.get("last_refreshed"), "licenceId": lic}
        build(path, meta, by_id, by_key)
    except Exception as e:  # fail soft: the previous directory.json keeps being used
        log(f"dinesafe ingest FAILED (keeping previous output): {type(e).__name__}: {e}")
        sys.exit(0)


def build(path, meta, by_id, by_key):
    rows = list(csv.DictReader(open(path, encoding="utf-8", newline="")))
    need = {"estId", "oldEstId", "estName", "address", "inspectionStatus", "inspectionDate", "typeDesc", "severity", "OutcomeDesc", "amountFined"}
    if len(rows) < 50000 or not need <= set(rows[0].keys()):
        raise RuntimeError(f"unexpected CSV shape: {len(rows)} rows, columns {list(rows[0].keys()) if rows else None}")
    # NB: in this feed `typeDesc` holds the infraction text (the City's column labels are shifted).
    ests: dict[str, list] = defaultdict(list)
    for r in rows:
        ests[r["estId"]].append(r)

    dropped = Counter()
    venues = []
    for est_id, rs in ests.items():
        r0 = rs[0]
        name = fix_name(r0["estName"])
        street, unit, postal = split_address(r0["address"])
        old = (r0.get("oldEstId") or "").strip()
        raw_type = by_id.get(old)
        src = "dinesafe"
        if raw_type is None:
            # exact historical name + address (addresses there carry no postal code/unit)
            raw_type = by_key.get(norm(r0["estName"]) + "|" + norm(street))
        if raw_type is not None:
            if raw_type not in KEEP_TYPES:
                dropped[raw_type] += 1
                continue
            kind, label = KEEP_TYPES[raw_type]
            if kind in ("restaurant", "takeout") and CAFE_RE.search(name):
                kind, label = "cafe", "Café"
        else:
            src = "name"
            c = classify_by_name(name)
            if not c:
                dropped["(name rules)"] += 1
                continue
            kind, label = c
            if kind == "other":
                src = None  # type unknown
        by_date: dict[str, dict] = {}
        for r in rs:
            d = r["inspectionDate"]
            ins = by_date.setdefault(d, {"d": d, "s": r["inspectionStatus"], "inf": [], "o": None})
            txt = (r["typeDesc"] or "").strip()
            if txt and txt.lower() != "none":
                sev = (r["severity"] or "").strip()[:1]
                it = {"t": fix_infraction(txt)}
                if sev in ("M", "S", "C"):
                    it["v"] = sev
                if it not in ins["inf"]:
                    ins["inf"].append(it)
            od = (r.get("OutcomeDesc") or "").strip()
            if od and od.lower() not in ("none", ""):
                amt = (r.get("amountFined") or "").strip()
                o = od.replace(":", " -")
                if amt and amt.lower() != "none":
                    try:
                        o += f" (${float(amt):,.0f})"
                    except ValueError:
                        pass
                ins["o"] = o
        insp = sorted(by_date.values(), key=lambda x: x["d"], reverse=True)
        for i in insp:
            if i["o"] is None:
                del i["o"]
            i["inf"].sort(key=lambda x: ("CSM".find(x["v"]) if x.get("v") else 3, x["t"]))
        venues.append({
            "estId": est_id, "name": name, "street": street, "unit": unit, "postal": postal,
            "kind": kind, "type": label, "typeSource": src, "insp": insp,
        })

    # same business registered twice (old + new establishment id): merge by name + street + postal
    merged: dict[str, dict] = {}
    for v in sorted(venues, key=lambda v: v["insp"][0]["d"], reverse=True):
        k = f"{norm(v['name'])}|{norm(v['street'])}|{v['postal'] or ''}|{norm(v['unit'] or '')}"
        if k in merged:
            m = merged[k]
            seen = {i["d"] for i in m["insp"]}
            m["insp"] += [i for i in v["insp"] if i["d"] not in seen]
            m["insp"].sort(key=lambda x: x["d"], reverse=True)
            m["estIds"].append(v["estId"])
        else:
            v["estIds"] = [v["estId"]]
            merged[k] = v
    venues = list(merged.values())

    # stable ids: name + street number + postal (collisions get a short hash of the establishment id)
    def slug(s):
        s = re.sub(r"[’'`]", "", s.lower())
        return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

    used: dict[str, int] = defaultdict(int)
    for v in venues:
        num = re.match(r"^(\d+[a-z]?)", v["street"].lower())
        base = "-".join(x for x in [slug(v["name"])[:50] or "place", num.group(1) if num else slug(v["street"])[:20], slug(v["postal"] or "")] if x)
        v["id"] = base
        used[base] += 1
    for v in venues:
        if used[v["id"]] > 1:
            v["id"] += "-" + hashlib.sha1(v["estId"].encode()).hexdigest()[:4]
    ids = Counter(v["id"] for v in venues)
    assert max(ids.values()) == 1, "duplicate ids"
    venues.sort(key=lambda v: v["id"])

    latest = max(i["d"] for v in venues for i in v["insp"])
    out = {
        "generatedAt": dt.datetime.now(TZ).isoformat(timespec="seconds"),
        "latestInspection": latest,
        "source": {
            "name": "City of Toronto DineSafe (Toronto Public Health)",
            "dataset": DATASET_PAGE,
            "licence": "Open Government Licence - Toronto",
            "licenceUrl": LICENCE_URL,
            "attribution": "Contains information licensed under the Open Government Licence - Toronto.",
            **meta,
        },
        "venues": venues,
    }
    os.makedirs(OUT_DIR, exist_ok=True)
    tmp = OUT_PATH + ".tmp"
    with open(tmp, "w") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
    os.replace(tmp, OUT_PATH)
    kinds = Counter(v["kind"] for v in venues)
    log(f"dinesafe: {len(ests)} establishments in feed -> {len(venues)} kept; latest inspection {latest}")
    log("  by type:", dict(kinds.most_common()))
    log("  type unknown (name-only, no verified type):", sum(1 for v in venues if v["typeSource"] is None),
        "| inferred from name:", sum(1 for v in venues if v["typeSource"] == "name"))
    log("  dropped:", dict(dropped.most_common(12)))


if __name__ == "__main__":
    main()
