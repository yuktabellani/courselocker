"""Builds public/districts/srvusd/courses.js and interests.js from SRVUSD's 2026-27 high school course catalog.

    python3 -I docs/districts/srvusd/build.py

Source: docs/districts/srvusd/schoolinks-2026-27.json, SRVUSD's public catalog on SchooLinks
(app.schoolinks.com/course-catalog/san-ramon-valley-unified, "High School Course Catalog 2026-27 Website" on srvusd.net),
saved with the high schools offering each course (fetch.md says how). Courses offered under more than one course number
(one per campus) are merged into one row with every school that offers it.

Credits: SRVUSD counts 10 credits for a year-long course and 5 for a semester. CourseLocker counts a year-long course
as 1 (one period for the year), so credits here are SRVUSD credits / 10 and the app shows them x10 (registry unit: 10).
Grade ranges are the catalog's ("gc"). Prerequisites are the catalog's "Completion of ..." lines, mapped to tags below.
Rows use the same format as FISD's courses.js: [id, name, credit, department, "gmin-gmax", counts, extras], plus
extras "sch" (the schools offering it, when not all six) and "ag" (the UC/CSU a-g area, from the catalog's tags).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HERE = ROOT / "docs/districts/srvusd"
SRC = json.load(open(HERE / "schoolinks-2026-27.json", encoding="utf-8"))
ALL_SCHOOLS = ["CHS", "DVHS", "MVHS", "SRVHS", "DAHS", "VS"]

# SchooLinks shortens names; the catalog's full names (2024-25 catalog wording where SchooLinks truncates)
RENAME = {
    "Architect Des": "Architectural Design", "Architect Des2": "Architectural Design 2",
    "Bldg Basic Robots": "Building Basic Robots", "Career in Teaching 2": "Careers in Teaching 2",
    "Dev Psych of Child": "Developmental Psychology of Children", "Dev Psych of Children": "Developmental Psychology of Children",
    "Dev Psych of Children II": "Developmental Psychology of Children II",
    "Fundamentals of Fashion & Int": "Fundamentals of Fashion & Interior Design",
    "Human Body Systems (PLTW) H": "Human Body Systems Honors (PLTW)",
    "Medical Interventions (PLTW) H": "Medical Interventions Honors (PLTW)",
    "Prin of Biomedical Sci (PLTW)H": "Principles of Biomedical Science Honors (PLTW)",
    "Intro to Business & Ent": "Introduction to Business & Entrepreneurship",
    "Intro to Careers in Finance": "Introduction to Careers in Finance",
    "Personal Finance w/ Bus Applic": "Personal Finance with Business Applications",
    "Sports Med": "Sports Medicine", "Sports Med Adv": "Sports Medicine Advanced",
    "Strategies in Shop Fundamental": "Strategies in Shop Fundamentals",
    "VS.Net Programming": "Computer Science C++ (VS.Net)",
    "Forensics: Sci to Solve Myster": "Forensics: Using Science to Solve Mysteries",
    "Market & Sales for Tour & Hosp": "Marketing & Sales for Tourism & Hospitality",
    "Academic Enrich": "Academic Enrichment",
    "AP English Literature & Comp.": "AP English Literature & Composition",
    "AP English Language & Comp": "AP English Language & Composition",
    "English 12 Emph Social Justice": "English 12: Social Justice", "Women's Lit 12": "Women's Literature",
    "English 9-Justice & Community": "English 9: Justice & Community", "English 11 Justice & Community": "English 11: Justice & Community",
    "AP Chinese Language/Culture V": "AP Chinese Language & Culture", "AP Japanese Language/Culture": "AP Japanese Language & Culture",
    "American Sign I": "American Sign Language I", "American Sign II": "American Sign Language II",
    "American Sign III": "American Sign Language III",
    "Art of Video Pro 1": "Art of Video Production 1", "Art of Video Pro 2": "Art of Video Production 2",
    "Intro to Music Theory & Perfo": "Intro to Music Theory & Performance", "Oral Interpret": "Oral Interpretation",
    "Perform Arts Asst": "Performing Arts Assistant", "Strat in Foundational Theatre": "Strategies in Foundational Theatre",
    "Wind Ens 2": "Wind Ensemble 2", "Photo Adv": "Photography Advanced", "Photo 1": "Photography 1",
    "Digital Photo": "Digital Photography", "Play Production Adv": "Play Production Advanced",
    "AP Studio Art: 2-D Design": "AP 2-D Art & Design", "AP Studio Art: 3-D Design": "AP 3-D Art & Design",
    "AP Studio Art: Drawing": "AP Drawing",
    "Anatomy and Physi Honors": "Anatomy and Physiology Honors",
    "Forensic Sci: Adv Investigate": "Forensic Science Honors: Advanced Investigations",
    "ForensicSci: CrimInvest Honors": "Forensic Science: Criminal Investigation Honors",
    "Forensic Science 1, Honors": "Forensic Science 1 Honors", "Forensic Science 2, Honors": "Forensic Science 2 Honors",
    "Pre Calc/Trig Honors": "Precalculus with Trigonometry Honors", "Precalculus/Trig": "Precalculus with Trigonometry",
    "Math Topics Adv": "Advanced Math Topics",
    "AP Government & Politics Comp": "AP Comparative Government & Politics", "AP Government & Politics US": "AP US Government & Politics",
    "Law (Introduction to)": "Introduction to Law", "Modern East Asian Hist Honors": "Modern East Asian History Honors",
    "World War II (History of)": "History of World War II", "US History I-II": "US History", "World History I-II": "World History",
    "American Govt": "American Government", "Speech & Debate Adv": "Speech & Debate Advanced",
    "Precalculus Edgenuity": "Precalculus (online, Edgenuity)", "Engineering & Design Edgenuity": "Engineering & Design (online, Edgenuity)",
    "Health Science & Medical Tech": "Health Science & Medical Technology",
    "AP Physics C: Mechanics": "AP Physics C: Mechanics",
}

# what each SchooLinks subject counts toward (SRVUSD's requirement areas; "tech" = Career Tech & Applied Arts)
SUBJECT = {"English": "eng", "Math": "math", "Science": "sci", "Social Science": "ss", "Foreign Language": "wl",
           "Fine Arts": "fa", "Applied Arts": "tech", "ROP Courses": "tech", "Edgenuity CP": "tech", "Physical Education": "pe",
           "Health": "health", "Electives": "", "Unscheduled": "", None: "math"}  # the one course with no subject is Precalculus
DEPT = {"English": "English", "Math": "Math", "Science": "Science", "Social Science": "Social Science",
        "Foreign Language": "World Language", "Fine Arts": "Visual & Performing Arts", "Applied Arts": "Career Tech & Applied Arts",
        "ROP Courses": "Career Tech & Applied Arts", "Edgenuity CP": "Career Tech & Applied Arts", "Physical Education": "PE",
        "Health": "Health", "Electives": "Electives", "Unscheduled": "Electives", None: "Math"}

# tags (what prerequisites and requirement checks look for), by course number
TAGS = {
    # English: 9th, 10th and 11th grade courses (12th grade English is a choice of courses, so no tag)
    "ENE9**": "e1", "ENE9JC*": "e1", "ENE10*": "e2", "ENE10GS*": "e2", "ENE10U": "e2", "ENE11*": "e3", "ENE11JC*": "e3",
    "ENLCAP": "aplang",
    # Math
    "MAA1**": "alg1", "MAAE1*": "alg1e1", "MAAE2*": "alg1", "MAG***": "geo", "MAA2**": "alg2", "MAAA2*": "alg2",
    "MATMA*": "precal", "MATMAH": "precal", "MAC***": "calc", "MACABP": "calc", "MACBCP": "bc", "MAS***": "stats", "MAS*AP": "stats",
    "MA1104CA": "precal",
    # Science: life and physical science (graduation needs one year of each)
    "SCBLE*": ["bio", "life"], "SCB***": ["bio", "life"], "SCB*AP": "life", "SCAP**": "life", "SCAP*H": "life", "SCMB**": "life",
    "SCESAP": "life", "SCCES*": ["chem", "physci"], "SCC**H": ["chem", "physci"], "SCC*AP": "physci", "SCEC**": ["chem", "physci"],
    "SCPU**": ["phys", "physci"], "SCP**H": ["phys", "physci"], "SCP***": ["phys", "physci"], "SCP2AP": "physci", "SCPCAP": "physci",
    "SCIPS*": "physci", "SCASTSS*": "physci", "SCFOS*": "forsci", "SCFS1*": "forsci",
    # Social Science
    "SSITES*": "eth", "SSWH**": "wh", "SSWHAP": "wh", "SSWHGS*": "wh", "SSEHAP": "wh", "SSUS**": "ush", "SSUSAP": "ush",
    "SSAG**": "gov", "SSAGAP": "gov", "SSAGSP": "gov",
    "SSE***": "eco", "SSEMAP": "eco", "SSEMIP": "micro",
    "PE9**N": "pe9",
    # CTE and arts sequences
    "VACSPP": "cs1", "VACPL*": "cs1", "ROCAD*": "archd", "ROCIT*": "teach", "RODPC*": "devpsy", "RODPCZ": "devpsy",
    "VAIBE*": "bus", "VACA1*": "culin", "ROSM**": "sportsmed", "VAHBSH": "hbs", "VAPBSH": "pbs", "NDPCN*": "peer",
    "FACER1": "cer1", "FAA1**": "art1", "FAA2**": "art2", "FAA3**": "art3", "FAAV1*": "video1", "FACGA*": "cga1",
    "FATA1*": "th1", "FATA2*": "th2", "FATA3*": "th3", "FAP1**": "photo1", "FADPH*": "photo1", "NDS*AP": "apsem", "ENS*AP": "apsem",
    "VAAU1N": "auto1",
}
# prerequisites ("Completion of ..."): any one of these tags in an earlier year
PRE = {
    "ROC*AP": "cs1", "VAC*AP": "cs1", "ROCAD2": "archd", "ROCT2N": "teach", "RODPC2": "devpsy", "VAEE**": "bus",
    "ROIC**": "culin", "ROMI*H": "hbs", "VAHBSH": "pbs", "ROSMAN": "sportsmed", "NDPC2*": "peer", "FACERU": "cer1", "FAA2**": "art1",
    "FAA3**": "art2", "FAA5**": "art3", "FAAV2*": "video1", "FACGA2*": "cga1", "FATAD*H": "th2", "FAPA**": "photo1",
    "FATA2*": "th1", "FATA3*": "th1", "FATA4*": "th1",
    "MACABP": "precal", "MACBCP": "calc", "MAS*AP": "alg2", "MAAA2*": "geo", "MAA2**": "geo", "MAC***": "precal", "MAG***": "alg1",
    "MAPF**": "alg2", "MAPF*N": "alg1", "MATMAH": "alg2", "MATMA*": "alg2", "MAS***": "alg2", "MAAE2*": "alg1e1",
    "SCB*AP": "chem", "SCC*AP": "chem", "SCESAP": "chem", "SCP2AP": "phys", "SCPCAP": "phys", "SCC**H": "bio", "SCCES*": "bio",
    "SCEC**": "bio", "SCFSAH": "forsci", "SCFOS*": "chem", "SCFS*H": "chem", "SCP**H": "alg2", "SCPU**": "bio",
    "NDERAP": "apsem", "ENE10*": "e1", "ENE10U": "e1", "ENE11*": "e2", "ENE11JC*": "e2", "ROAUTN": "auto1",
}
ENG12 = {"ENE12*", "ENE12ESJ", "ENELAP", "ENBL**", "ENN***", "ENSFF*", "ENSH**", "ENHJ**", "ENWL**"}
NOTES = {
    "ENE10GS*": "Two-period class with World History – Global Studies (take both)",
    "SSWHGS*": "Two-period class with English 10 – Global Studies (take both)",
    "SSCPAP": "An elective; it doesn't replace American Government", "SSCPSP": "An elective; it doesn't replace American Government",
    "SSEMAP": "Taken together with AP Microeconomics", "SSEMIP": "Taken together with AP Macroeconomics",
    "SSEHAP": "Counts as the World History requirement",
    "MAAE1*": "First year of a two-year Algebra 1", "MAAE2*": "Second year: completes Algebra 1",
    "PEPE*I": "By application: an outside sport or activity", "FATAD*H": "Two years of theatre or instructor permission",
    "VS:": "Venture (Independent Study) School",
}
SEARCH = {"VACSPP": "coding programming computers", "ROC*AP": "coding programming java", "VACPL*": "coding programming c++",
          "RORB**": "robots engineering", "VABBRN": "robots", "VACA1*": "cooking chef", "ROIC**": "cooking chef",
          "ROSM**": "athletic trainer injuries medicine", "VAPBSH": "doctor medicine biomedical", "VAHBSH": "doctor medicine",
          "ROMI*H": "doctor medicine", "SSL***": "lawyer court", "NDMT*N": "lawyer court", "FAAV1*": "film video",
          "FACGA*": "graphic design art", "VAAU1N": "cars mechanic", "ROAUTN": "cars mechanic", "PE9**N": "gym",
          "PEPE*I": "sports athletics", "NDSD**": "debate public speaking", "ROCIT*": "teacher teaching",
          "NDPUB*": "yearbook", "NDJ1**": "newspaper writing", "NDH***": "health"}

def slug(name):
    s = name.lower().replace("&", " and ").replace("+", "p")
    s = re.sub(r"\(.*?\)", lambda m: " " + m.group(0)[1:-1], s)
    words = [w for w in re.split(r"[^a-z0-9]+", s) if w and w not in {"and", "the", "of", "to", "with", "w", "in"}]
    return "".join(w[:4] for w in words)[:14] or "course"

def grades(c):
    g = sorted({int(x["grade"]) for x in c["grades_eligible"]})
    return (g[0], g[-1]) if g else (9, 12)

def ag(c):
    for t in c["tags"]:
        m = re.match(r"A-G - ([A-G])$", t.get("name") or t.get("symbol") or "")
        if m:
            return m.group(1).lower()
    return None

# ---- merge course numbers offered under the same name, credits and area ----
rows = {}
for c in SRC:
    cid, subj = c["course_id"], (c.get("subject") or {}).get("name")
    if subj == "Unscheduled":
        continue  # an unscheduled period: one "latearr" row below
    name = RENAME.get(c["name"].strip(), c["name"].strip())
    counts = SUBJECT[subj]
    if cid in ENG12 or c["name"].startswith("AP English"):
        counts = "eng"
    if cid in {"NDCW*N", "NDELBN", "NDELIN", "NDCLAN", "EL3610", "EL1120"}:  # no English/science credit stated: elective
        counts = "ss" if cid == "EL1120" else ""
    if re.match(r"(PE|FA)D|FAID|PEID", cid) or "Dance" in name:
        counts = "fa|pe"  # dance: Fine Arts or PE (catalog: "provided it is not used for PE credit")
    if name == "Introduction to Dance":
        counts = "fa|pe"
    if subj == "ROP Courses":
        name += " (ROP)"
    key = (name, c["credits"], counts)
    r = rows.get(key)
    g0, g1 = grades(c)
    if r:
        r["schools"] |= set(c["schools"]); r["g"] = (min(r["g"][0], g0), max(r["g"][1], g1)); r["ids"].append(cid)
        r["ag"] = r["ag"] or ag(c)
        continue
    rows[key] = {"name": name, "credit": c["credits"] / 10, "counts": counts, "dept": DEPT[subj], "g": (g0, g1),
                 "schools": set(c["schools"]), "ids": [cid], "ag": ag(c), "c": c}

# two rows with one name (a 10-credit and a 5-credit Weights, Math and CTE Personal Finance): say which is which
by_name = {}
for r in rows.values():
    by_name.setdefault(r["name"], []).append(r)
for name, rs in by_name.items():
    if len(rs) < 2:
        continue
    if len({r["credit"] for r in rs}) > 1:
        for r in rs:
            if r["credit"] < 1:
                r["name"] += " (semester)"
    if len({r["counts"] for r in rs}) > 1:
        for r in rs:
            if r["counts"] and r["counts"] != "fa|pe":
                r["name"] += f" ({ {'eng': 'English', 'sci': 'Science', 'math': 'Math', 'tech': 'CTE', 'fa': 'Arts', 'pe': 'PE', 'ss': 'Social Science'}.get(r['counts'], r['counts']) })"
    if len({r["name"] for r in rs}) < len(rs):  # still the same: number them by school
        for r in rs[1:]:
            r["name"] += f" ({'/'.join(sorted(r['schools']))})"

ORDER = ["eng", "math", "sci", "ss", "wl", "fa", "fa|pe", "tech", "pe", "health", ""]
LANGS = ["Spanish", "French", "Chinese Mandarin", "Japanese", "Korean", "American Sign Language"]
used = set()
out = []
for r in sorted(rows.values(), key=lambda r: (ORDER.index(r["counts"]), r["dept"], r["name"])):
    c, cid = r["c"], r["ids"][0]
    ex = {}
    tags = []
    for i in r["ids"]:
        t = TAGS.get(i)
        tags += t if isinstance(t, list) else [t] if t else []
    if tags:
        ex["t"] = sorted(set(tags), key=tags.index)
        if len(ex["t"]) == 1:
            ex["t"] = ex["t"][0]
    pre = next((PRE[i] for i in r["ids"] if i in PRE), None)
    if cid in ENG12:
        pre = ["e3", "aplang"]
    lang = next((l for l in LANGS if l in r["name"] or l.replace(" Mandarin", "") in r["name"]), None) if r["counts"] == "wl" else None
    if lang:
        ex["lang"] = lang
        lvl = re.search(r"\b(I{1,3}|IV|V)\b", r["name"])
        n = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5}.get(lvl.group(1)) if lvl else (5 if r["name"].startswith("AP") else None)
        if n:
            ex.setdefault("t", f"{slug(lang)}{n}")
            if n > 1:
                pre = f"{slug(lang)}{n - 1}" if not r["name"].startswith("AP") else f"{slug(lang)}4"
            if n == 1 and lang != "American Sign Language" and lang != "Korean":
                ex["ms"] = 1  # SRVUSD middle schools teach level I as World Language 1A + 1B
    if pre:
        ex["pre"] = pre if isinstance(pre, list) else [pre]
    if r["name"].startswith("AP ") or " AP " in r["name"]:
        ex["lv"] = "AP"
    elif re.search(r"\bHonors\b", r["name"]) or cid.endswith("H") and cid[:2] in {"SC", "FA", "FL", "MA", "SS", "VA", "RO"}:
        ex["lv"] = "ADV"
    if cid == "MAA1**":
        ex["ms"] = 1  # 8th grade Algebra 1 (middle school catalog) meets the Algebra 1 requirement
    if r["schools"] != set(ALL_SCHOOLS):
        ex["sch"] = [s for s in ALL_SCHOOLS if s in r["schools"]]
    if r["ag"]:
        ex["ag"] = r["ag"]
    note = next((NOTES[i] for i in r["ids"] if i in NOTES), None)
    rn = re.sub(r"\s+", " ", c.get("requirement_notes") or "").strip()
    rn = re.sub(r"\s*\b(CHS|DVHS|MVHS|SRVHS)(, (CHS|DVHS|MVHS|SRVHS))*: \d+\w*(-\d+\w*)?.*$", "", rn)  # per-school grade notes
    if not note and rn and len(rn) <= 110 and not rn.startswith("This course is designed"):
        note = rn.rstrip(".")
    if not note and r["schools"] <= {"VS", "DAHS"}:
        note = {"VS": "Venture (Independent Study) School", "DAHS": "Del Amigo High (continuation school)"}.get(next(iter(r["schools"])), "Del Amigo and Venture")
    if note:
        ex["note"] = note
    if "PE - Independent Study" in r["name"] or r["counts"] == "pe" and "Weights" not in r["name"]:
        pass
    if r["name"].startswith(("Work Experience", "Teacher Aide", "Tutor", "Library Services", "Leadership", "Academic Studies",
                             "Tutorial", "AVID Tutor", "Performing Arts Assistant")) or r["counts"] == "pe" and r["name"] != "PE 9":
        ex["rep"] = 1  # can be taken more than one year
    g0, g1 = r["g"]
    if r["name"] == "PE 9":
        g0, g1 = 9, 9
    ex["gc"] = 1
    base = slug(r["name"])
    i, sid = 2, base
    while sid in used:
        sid, i = f"{base}{i}", i + 1
    used.add(sid)
    r["id"] = sid
    gr = str(g0) if g0 == g1 else f"{g0}-{g1}"
    out.append([sid, r["name"], round(r["credit"], 2), r["dept"], gr, r["counts"], ex])

out.append(["latearr", "Unscheduled period (no class)", 0, "Electives", "9-12", "",
            {"rep": 1, "gc": 1, "sch": ["CHS", "MVHS", "SRVHS"], "note": "Students may take 5, 6 or 7 classes"}])
ID = {cid: r["id"] for r in rows.values() for cid in r["ids"]}

def js(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))

dst = ROOT / "public/districts/srvusd"
dst.mkdir(parents=True, exist_ok=True)
with open(dst / "courses.js", "w", encoding="utf-8") as f:
    f.write("// SRVUSD course catalog, built by docs/districts/srvusd/build.py from SRVUSD's 2026-27 high school course catalog\n"
            "// (SchooLinks). Don't edit by hand: change build.py and run it again. Credits: 1 = a year-long course (10 SRVUSD\n"
            "// credits). Extras also carry sch (high schools offering it, when not all) and ag (UC/CSU a-g area).\n")
    f.write("const COURSES = [\n" + ",\n".join("  " + js(r) for r in out) + ",\n];\n")
    f.write("const PATHWAYS = {}; // no Texas endorsements in California\n")
    f.write("// SRVUSD summer courses are taken at outside accredited schools (Summer Advancement), not from a district list.\n")
    f.write("const SUMMER_MIN = {};\nconst SUMMER_PRE = {};\nconst SUMMER_IDS = new Set();\n")
    f.write("const SEARCH_WORDS = " + js({ID[k]: v for k, v in SEARCH.items() if k in ID}) + ";\n")

# ---- interests: CTE and other pathways in the catalog, by the grades the catalog allows ----
def ids(*nums):
    return [ID[n] for n in nums]

def step(g, *nums):
    return {"g": g, "ids": ids(*nums)}

INTERESTS = [
    {"key": "cs", "icon": "💻", "label": "Computer Science", "endorse": "STEM", "blurb": "Coding, apps and how computers work.",
     "paths": [{"name": "Computer Science", "steps": [step(9, "VACSPP", "VACPL*"), step(10, "ROC*AP")]}],
     "extras": [{"id": ID["MACABP"], "g": 11, "why": "Most CS majors need calculus"}, {"id": ID["MAS*AP"], "g": 11, "why": "Data and statistics"}]},
    {"key": "eng", "icon": "⚙️", "label": "Engineering", "endorse": "STEM", "blurb": "Designing, building and testing things.",
     "paths": [{"name": "Engineering & Design (Monte Vista)", "steps": [step(10, "ROIE**"), step(11, "ROCAD*"), step(12, "ROCAD2")]},
               {"name": "Robotics (San Ramon Valley)", "steps": [step(9, "VABBRN"), step(11, "RORB**")]}],
     "extras": [{"id": ID["SCP**H"], "g": 11, "why": "Physics is the base of engineering"}, {"id": ID["SCPCAP"], "g": 12, "why": "Calculus-based physics"}]},
    {"key": "health", "icon": "🩺", "label": "Health & Medicine", "endorse": "PS", "blurb": "Doctors, nurses, therapists and the science of the body.",
     "paths": [{"name": "Biomedical Science (PLTW, Cal High)", "steps": [step(10, "VAPBSH"), step(11, "VAHBSH"), step(12, "ROMI*H")]},
               {"name": "Sports Medicine", "steps": [step(11, "ROSM**"), step(12, "ROSMAN")]},
               {"name": "Biotechnology (Dougherty Valley)", "steps": [step(11, "ROBLR*"), step(12, "ROBAR*")]}],
     "extras": [{"id": ID["SCAP**"], "g": 11, "why": "Anatomy for health careers"}, {"id": ID["SCB*AP"], "g": 11, "why": "College-level biology"}]},
    {"key": "bus", "icon": "💼", "label": "Business", "endorse": "BI", "blurb": "Starting and running a business, money and marketing.",
     "paths": [{"name": "Business & Entrepreneurship", "steps": [step(10, "VAIBE*"), step(11, "VAEE**")]}],
     "extras": [{"id": ID["SSEMAP"], "g": 12, "why": "Economics for business"}, {"id": ID["MAS*AP"], "g": 11, "why": "Statistics for business"}]},
    {"key": "cul", "icon": "🍳", "label": "Culinary Arts", "endorse": "BI", "blurb": "Cooking, baking and running a kitchen.",
     "paths": [{"name": "Culinary Arts", "steps": [step(9, "VACA1*"), step(11, "ROIC**")]}], "extras": []},
    {"key": "edu", "icon": "🍎", "label": "Teaching & Child Development", "endorse": "PS", "blurb": "Working with children and helping people learn.",
     "paths": [{"name": "Careers in Teaching", "steps": [step(11, "ROCIT*"), step(12, "ROCT2N")]},
               {"name": "Child Development (Monte Vista)", "steps": [step(11, "RODPC*"), step(12, "RODPC2")]}],
     "extras": [{"id": ID["SSP*AP"], "g": 11, "why": "How people think and learn"}]},
    {"key": "art", "icon": "🎨", "label": "Art & Media", "endorse": "AH", "blurb": "Drawing, design, photography and video.",
     "paths": [{"name": "Studio Art", "steps": [step(9, "FAA1**"), step(10, "FAA2**"), step(11, "FAA3**"), step(12, "FASDAP")]},
               {"name": "Video Production", "steps": [step(9, "FAAV1*"), step(10, "FAAV2*")]},
               {"name": "Graphic Design", "steps": [step(9, "FACGA*"), step(10, "FACGA2*")]}],
     "extras": [{"id": ID["FAAHAP"], "g": 11, "why": "AP Art History"}]},
    {"key": "perf", "icon": "🎭", "label": "Theatre & Music", "endorse": "AH", "blurb": "Acting, stagecraft, band, orchestra and choir.",
     "paths": [{"name": "Theatre", "steps": [step(9, "FATA1*"), step(10, "FATA2*"), step(11, "FATA3*"), step(12, "FATAD*H")]}],
     "extras": [{"id": ID["FAMTAP"], "g": 11, "why": "AP Music Theory"}]},
    {"key": "auto", "icon": "🚗", "label": "Automotive", "endorse": "BI", "blurb": "How cars work and how to fix them.",
     "paths": [{"name": "Automotive (San Ramon Valley)", "steps": [step(9, "VAAU1N"), step(10, "ROAUTN")]}], "extras": []},
    {"key": "law", "icon": "⚖️", "label": "Law & Government", "endorse": "PS", "blurb": "Courts, debate, politics and public service.",
     "paths": [{"name": "Law & Government", "steps": [step(10, "SSL***"), step(12, "SSAGAP")]}],
     "extras": [{"id": ID["NDSD**"], "g": 9, "why": "Public speaking and debate"}, {"id": ID["SSP*AP"], "g": 11, "why": "Psychology"}]},
    {"key": "research", "icon": "🔬", "label": "Research & Writing", "endorse": "MD", "blurb": "Asking questions, research projects and writing.",
     "paths": [{"name": "AP Capstone", "steps": [step(11, "NDS*AP"), step(12, "NDERAP")]}],
     "extras": [{"id": ID["ENLCAP"], "g": 11, "why": "College-level writing"}]},
]
with open(dst / "interests.js", "w", encoding="utf-8") as f:
    f.write("// SRVUSD interests: pathways built by docs/districts/srvusd/build.py from the 2026-27 catalog's CTE pathways and\n"
            "// course prerequisites (some are at one high school only). Don't edit by hand.\n")
    f.write("const INTERESTS = " + json.dumps(INTERESTS, ensure_ascii=False, indent=1) + ";\n")

# ---- which courses each high school offers (docs) ----
MAIN = ["CHS", "DVHS", "MVHS", "SRVHS"]
NAMES = {"CHS": "California High", "DVHS": "Dougherty Valley High", "MVHS": "Monte Vista High", "SRVHS": "San Ramon Valley High",
         "DAHS": "Del Amigo High", "VS": "Venture School"}
allmain = [r for r in out if set(MAIN) <= set(r[6].get("sch", ALL_SCHOOLS))]
some = [r for r in out if r not in allmain and set(r[6].get("sch", [])) & set(MAIN)]
alt = [r for r in out if r not in allmain and r not in some]
with open(HERE / "availability.md", "w", encoding="utf-8") as f:
    f.write("# SRVUSD 2026-27: which high schools offer each course\n\n"
            "Built by build.py from SRVUSD's SchooLinks catalog (each school's course list). Of the "
            f"{len(out)} courses in CourseLocker, **{len(allmain)}** are offered at all four comprehensive high schools "
            f"(California, Dougherty Valley, Monte Vista, San Ramon Valley), **{len(some)}** at only some of them, and "
            f"**{len(alt)}** only at Del Amigo High (continuation) or Venture (independent study).\n\n")
    f.write("| School | Courses offered |\n|---|---|\n")
    for s in ALL_SCHOOLS:
        f.write(f"| {NAMES[s]} ({s}) | {sum(1 for r in out if s in r[6].get('sch', ALL_SCHOOLS))} |\n")
    f.write("\n## Offered at only some of the four comprehensive high schools\n\n| Course | Area | Schools |\n|---|---|---|\n")
    for r in sorted(some, key=lambda r: (r[3], r[1])):
        f.write(f"| {r[1]} | {r[3]} | {', '.join(x for x in r[6]['sch'])} |\n")
    f.write("\n## Only at Del Amigo or Venture\n\n| Course | Area | Schools |\n|---|---|---|\n")
    for r in sorted(alt, key=lambda r: (r[3], r[1])):
        f.write(f"| {r[1]} | {r[3]} | {', '.join(r[6]['sch'])} |\n")
    f.write("\n## At all four comprehensive high schools\n\n" + ", ".join(sorted(r[1] for r in allmain)) + ".\n")
print(len(out), "courses;", len(allmain), "at all four main high schools;", len(some), "at some;", len(alt), "alternative only")
