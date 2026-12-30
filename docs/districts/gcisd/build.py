"""Builds public/districts/gcisd/courses.js and public/districts/gcisd/interests.js from GCISD's 2026-27 High School Course Selection Guide.

    python3 -I docs/districts/gcisd/build.py      (reads docs/districts/gcisd/courses-2026-27.json, made by extract.py)

Core courses (the ones graduation requirements and prerequisites depend on) are listed by hand below with the exact
names the guide uses; credits come from the guide when the extractor found them. CTE courses come from the guide's
program-of-study pages, which also give the pathways for Pathfinder's Ideas tab. Grade ranges are the guide's where it
states them ("gc"), else the usual sequence, and the app words those warnings as "usually".
Rows use the same format as public/courses.js: [id, name, credit, department, "gmin-gmax", counts, extras].
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SRC = json.load(open(ROOT / "docs/districts/gcisd/courses-2026-27.json", encoding="utf-8"))

def clean(n):
    n = re.sub(r"^(College Board Course Description|English Language Arts Electives|Social Studies Electives|General Electives|FINE ARTS|GCISD THEATRE|Spanish(?= Spanish))\s+", "", n)
    n = re.sub(r"\s*\((Enrollment[- ]Based|Dual [Oo]ption [Aa]vailab\w*|may count as [^)]*)\)|\s*TECC\b|\*\*Course offered at middle school level\s*", "", n)
    return re.sub(r"\s+", " ", n).strip()

GUIDE = {}
for e in SRC:
    GUIDE.setdefault(clean(e["name"]), e)

def credit_of(name, default):
    e = GUIDE.get(name)
    return e["credits"] if e and e.get("credits") else default

def grades_of(name):
    e = GUIDE.get(name)
    g = (e or {}).get("grades") or ""
    nums = [int(x) for x in re.findall(r"\b(9|1[0-2])", g)]
    return f"{min(nums)}-{max(nums)}" if nums else None

# ---------- core courses, by hand ----------
# (id, guide name, default credit, department, usual grades, counts, extras)
CORE = [
    # English (4 credits; English 1 and 2 have EOCs)
    ("eng1", "English 1", 1, "English", "9", "eng", {"t": "e1", "eoc": "English I"}),
    ("eng1a", "English 1 Advanced", 1, "English", "9", "eng", {"t": "e1", "lv": "ADV", "eoc": "English I"}),
    ("gteng1", "GT English 1 Advanced", 1, "English", "9", "eng", {"t": "e1", "lv": "GT", "eoc": "English I", "note": "GT students"}),
    ("eng2", "English 2", 1, "English", "10", "eng", {"t": "e2", "pre": ["e1"], "eoc": "English II"}),
    ("eng2a", "English 2 Advanced", 1, "English", "10", "eng", {"t": "e2", "lv": "ADV", "pre": ["e1"], "eoc": "English II"}),
    ("gteng2", "GT English 2 Advanced", 1, "English", "10", "eng", {"t": "e2", "lv": "GT", "pre": ["e1"], "eoc": "English II", "note": "GT students"}),
    ("eng3", "English 3", 1, "English", "11", "eng", {"t": "e3", "pre": ["e2"]}),
    ("aplang", "AP Language and Composition", 1, "English", "11-12", "eng", {"t": "e3", "lv": "AP", "pre": ["e2"], "note": "Counts as English 3 or English 4"}),
    ("dceng3", "Dual English 3 – TCC Composition 1/2", 1, "English", "11", "eng", {"t": "e3", "lv": "DC", "pre": ["e2"], "note": "TCC 1301 & 1302; TCC admission standards"}),
    ("eng4", "English 4", 1, "English", "12", "eng", {"t": "e4", "pre": ["e3"]}),
    ("aplit", "AP Literature and Composition", 1, "English", "12", "eng", {"t": "e4", "lv": "AP", "pre": ["e3"]}),
    ("dceng4", "Dual English 4 – TCC World Literature", 1, "English", "12", "eng", {"t": "e4", "lv": "DC", "pre": ["e3"], "note": "TCC 2332 & 2333; TCC admission standards"}),
    ("apsem", "AP Capstone Seminar", 1, "English", "11-12", "", {"t": "apsem", "lv": "AP", "note": "Junior or senior standing"}),
    ("apres", "AP Research", 1, "English", "12", "", {"lv": "AP", "pre": ["apsem"]}),
    ("crwrite", "Creative Writing 1", 1, "English", "9-12", "", {}),
    ("journ1", "Journalism 1", 1, "English", "9-12", "", {}),
    ("debate1", "Debate 1", 1, "English", "9-12", "", {}),
    ("profcomm", "Professional Communications", 0.5, "English", "9-12", "speech", {"t": "speech", "ms": 1, "note": "GCISD local requirement"}),
    # Math (4 credits with an endorsement; Algebra 1 has an EOC)
    ("alg1", "Algebra 1", 1, "Math", "9", "math", {"t": "alg1", "eoc": "Algebra I", "ms": 1}),
    ("alg1a", "Algebra 1 Advanced", 1, "Math", "9", "math", {"t": "alg1", "lv": "ADV", "eoc": "Algebra I", "ms": 1}),
    ("geo", "Geometry", 1, "Math", "9-12", "math", {"t": "geo", "pre": ["alg1"]}),
    ("geoa", "Geometry Advanced", 1, "Math", "9-12", "math", {"t": "geo", "lv": "ADV", "pre": ["alg1"], "ms": 1}),
    ("gtgeoa", "GT Geometry Advanced", 1, "Math", "9-12", "math", {"t": "geo", "lv": "GT", "pre": ["alg1"], "ms": 1, "note": "GT students"}),
    ("mma", "Mathematical Models with Applications", 1, "Math", "10-12", "math", {"pre": ["alg1"]}),
    ("alg2", "Algebra 2", 1, "Math", "10-12", "math", {"t": "alg2", "pre": ["alg1"]}),
    ("alg2a", "Algebra 2 Advanced", 1, "Math", "10-12", "math", {"t": "alg2", "lv": "ADV", "pre": ["alg1"]}),
    ("gtalg2a", "GT Algebra 2 Advanced", 1, "Math", "10-12", "math", {"t": "alg2", "lv": "GT", "pre": ["alg1"], "note": "GT students"}),
    ("aqr", "Advanced Quantitative Reasoning", 1, "Math", "11-12", "math", {"pre": ["geo"]}),
    ("finmath", "Financial Mathematics", 1, "Math", "10-12", "math", {"pre": ["alg1"]}),
    ("stats", "Statistics", 1, "Math", "11-12", "math", {"pre": ["alg2"]}),
    ("apstat", "AP Statistics", 1, "Math", "11-12", "math", {"lv": "AP", "pre": ["alg2"]}),
    ("precal", "Precalculus", 1, "Math", "11-12", "math", {"t": "precal", "pre": ["alg2"]}),
    ("precala", "Precalculus Advanced", 1, "Math", "10-12", "math", {"t": "precal", "lv": "ADV", "pre": ["alg2"]}),
    ("appre", "AP Precalculus", 1, "Math", "10-12", "math", {"t": "precal", "lv": "AP", "pre": ["alg2"]}),
    ("calcab", "AP Calculus AB", 1, "Math", "11-12", "math", {"t": "calc", "lv": "AP", "pre": ["precal"]}),
    ("calcbc", "AP Calculus BC", 1, "Math", "11-12", "math", {"t": "calc", "lv": "AP", "pre": ["precal"]}),
    ("multivar", "Multivariable Calculus", 1, "Math", "12", "math", {"lv": "AP", "pre": ["calc"], "note": "Post-AP, weighted like AP"}),
    # Science (4 credits with an endorsement: Biology + IPC, Chemistry or Physics + 2 more; Biology has an EOC)
    ("ipc", "Integrated Physics and Chemistry", 1, "Science", "9-11", "sci", {"t": "ipc"}),
    ("bio", "Biology", 1, "Science", "9", "sci", {"t": "bio", "eoc": "Biology", "ms": 1}),
    ("bioa", "Biology Advanced", 1, "Science", "9", "sci", {"t": "bio", "lv": "ADV", "eoc": "Biology", "ms": 1}),
    ("chem", "Chemistry", 1, "Science", "10-12", "sci", {"t": "chem", "pre": ["alg1"]}),
    ("chema", "Chemistry Advanced", 1, "Science", "10-12", "sci", {"t": "chem", "lv": "ADV", "pre": ["alg1"]}),
    ("gtchema", "GT Chemistry Advanced", 1, "Science", "9-12", "sci", {"t": "chem", "lv": "GT", "pre": ["alg1"], "note": "GT students"}),
    ("phys", "Physics", 1, "Science", "10-12", "sci", {"t": "phys", "pre": ["alg1"]}),
    ("apphys1", "AP Physics 1 – Algebra-Based", 1, "Science", "10-12", "sci", {"t": "phys", "lv": "AP", "pre": ["alg1"]}),
    ("apbio", "AP Biology", 1, "Science", "11-12", "sci", {"lv": "AP", "pre": ["bio"]}),
    ("apchem", "AP Chemistry", 1, "Science", "11-12", "sci", {"lv": "AP", "pre": ["chem"]}),
    ("apphysm", "AP Physics C – Mechanics", 1, "Science", "11-12", "sci", {"lv": "AP", "pre": ["phys", "calc"]}),
    ("apphyse", "AP Physics C – Electricity and Magnetism", 1, "Science", "12", "sci", {"lv": "AP", "pre": ["phys", "calc"]}),
    ("envsys", "Environmental Systems", 1, "Science", "11-12", "sci", {}),
    ("apenv", "AP Environmental Science", 1, "Science", "10-12", "sci", {"lv": "AP", "pre": ["bio"]}),
    ("anat", "Anatomy and Physiology", 1, "Science", "11-12", "sci", {"pre": ["bio"], "p": "Diagnostic & Therapeutic Services"}),
    ("astro", "Astronomy", 1, "Science", "11-12", "sci", {}),
    ("earthsys", "Earth Systems Science", 1, "Science", "11-12", "sci", {}),
    ("aquatic", "Aquatic Science", 1, "Science", "10-12", "sci", {"pre": ["bio"]}),
    ("foodsci", "Food Science", 1, "Science", "11-12", "sci", {"pre": ["bio"]}),
    ("forensic", "Forensic Science", 1, "Science", "11-12", "sci", {"pre": ["bio", "chem"], "p": "Law Enforcement Services"}),
    ("medmicro", "Medical Microbiology", 1, "Science", "11-12", "sci", {"pre": ["bio", "chem"], "p": "Diagnostic & Therapeutic Services"}),
    ("pathophys", "Pathophysiology", 1, "Science", "11-12", "sci", {"pre": ["bio", "chem"]}),
    # Social Studies (4 credits with an endorsement; US History has an EOC)
    ("wg", "World Geography", 1, "Social Studies", "9-12", "ss", {"t": "wg"}),
    ("wga", "World Geography Advanced", 1, "Social Studies", "9-12", "ss", {"t": "wg", "lv": "ADV"}),
    ("aphug", "AP Human Geography", 1, "Social Studies", "9-12", "ss", {"t": "wg", "lv": "AP", "note": "Counts as World Geography"}),
    ("wh", "World History", 1, "Social Studies", "10-12", "ss", {"t": "wh"}),
    ("wha", "World History Advanced", 1, "Social Studies", "10-12", "ss", {"t": "wh", "lv": "ADV"}),
    ("apwh", "AP Modern World History", 1, "Social Studies", "10-12", "ss", {"t": "wh", "lv": "AP"}),
    ("ush", "United States History Since 1877", 1, "Social Studies", "11", "ss", {"t": "ush", "eoc": "US History"}),
    ("usha", "United States History Since 1877 Advanced", 1, "Social Studies", "11", "ss", {"t": "ush", "lv": "ADV", "eoc": "US History"}),
    ("apush", "AP United States History", 1, "Social Studies", "11", "ss", {"t": "ush", "lv": "AP", "eoc": "US History"}),
    ("gov", "United States Government", 0.5, "Social Studies", "12", "ss", {"t": "gov"}),
    ("apgov", "AP United States Government and Politics", 0.5, "Social Studies", "12", "ss", {"t": "gov", "lv": "AP"}),
    ("eco", "Economics with Emphasis on the Free Enterprise System", 0.5, "Social Studies", "12", "ss", {"t": "eco"}),
    ("pfle", "Personal Financial Literacy and Economics", 0.5, "Social Studies", "11-12", "ss", {"t": "eco", "note": "Counts as Economics"}),
    ("apmicro", "AP Microeconomics", 0.5, "Social Studies", "12", "ss", {"t": "eco", "lv": "AP"}),
    ("psych", "Psychology", 0.5, "Social Studies", "10-12", "", {}),
    ("appsych", "AP Psychology", 1, "Social Studies", "10-12", "", {"lv": "AP"}),
    ("apcompgov", "AP Comparative Government and Politics", 0.5, "Social Studies", "11-12", "", {"lv": "AP"}),
    ("apeuro", "AP European History", 1, "Social Studies", "10-12", "", {"lv": "AP"}),
    # World Languages (2 credits in the same language; computer programming can replace them)
    ("asl1", "American Sign Language 1", 1, "World Languages", "9-12", "wl", {"lang": "ASL", "t": "asl1"}),
    ("asl2", "American Sign Language 2", 1, "World Languages", "9-12", "wl", {"lang": "ASL", "t": "asl2", "pre": ["asl1"]}),
    ("asl3", "American Sign Language 3", 1, "World Languages", "10-12", "wl", {"lang": "ASL", "t": "asl3", "pre": ["asl2"]}),
    ("asl4", "American Sign Language 4 - Independent Study", 1, "World Languages", "11-12", "wl", {"lang": "ASL", "pre": ["asl3"]}),
    ("spa1", "Spanish 1", 1, "World Languages", "9-12", "wl", {"lang": "Spanish", "t": "spa1", "ms": 1}),
    ("spa2", "Spanish 2", 1, "World Languages", "9-12", "wl", {"lang": "Spanish", "t": "spa2", "pre": ["spa1"], "ms": 1}),
    ("spa2a", "Spanish 2 Advanced", 1, "World Languages", "9-12", "wl", {"lang": "Spanish", "t": "spa2", "lv": "ADV", "pre": ["spa1"], "ms": 1}),
    ("spa3", "Spanish 3 On-Level", 1, "World Languages", "10-12", "wl", {"lang": "Spanish", "t": "spa3", "pre": ["spa2"]}),
    ("spa3a", "Spanish 3 Advanced", 1, "World Languages", "10-12", "wl", {"lang": "Spanish", "t": "spa3", "lv": "ADV", "pre": ["spa2"]}),
    ("apspa4", "AP Spanish 4 Language and Culture", 1, "World Languages", "11-12", "wl", {"lang": "Spanish", "t": "spa4", "lv": "AP", "pre": ["spa3"]}),
    ("apspa5", "AP Spanish 5 Literature", 1, "World Languages", "12", "wl", {"lang": "Spanish", "lv": "AP", "pre": ["spa4"]}),
    # Computer science: GCISD lets computer programming replace the World Language credits
    ("apcsp", "AP Computer Science Principles", 1, "Technology & CS", "9-10", "wl", {"lang": "Computer Science", "t": "csp", "lv": "AP", "p": ["Programming & Software Development", "Cybersecurity", "Networking Systems"], "note": "Can count as World Language (computer programming)"}),
    ("apcsa", "AP Computer Science A", 1, "Technology & CS", "10-12", "math|wl", {"lang": "Computer Science", "t": "csa", "lv": "AP", "pre": ["csp"], "p": "Programming & Software Development", "note": "Can count as Math or World Language"}),
    ("cs3", "Computer Science 3", 1, "Technology & CS", "11-12", "wl", {"lang": "Computer Science", "pre": ["csa"], "p": "Programming & Software Development", "L3": 1}),
    # PE (1 credit; athletics, marching band in the fall and some dance can substitute) and Health (½, local)
    ("lfw", "PE- Lifetime Fitness and Wellness", 1, "PE & Health", "9-12", "pe", {}),
    ("weight", "PE 3 - B: Advanced Weight Training", 1, "PE & Health", "9-12", "pe", {}),
    ("outdoor", "PE/Adventure/Outdoor Education", 1, "PE & Health", "9-12", "pe", {}),
    ("athletics", "Athletics", 1, "PE & Health", "9-12", "pe", {"rep": 1, "note": "Counts as PE"}),
    ("health", "Health", 0.5, "PE & Health", "9-12", "health", {"ms": 1, "note": "GCISD local requirement"}),
    # Fine Arts (1 credit)
    ("art1", "Art 1", 1, "Fine Arts", "9-12", "fa", {"t": "art1", "p": "Art"}),
    ("art1a", "Art 1 Advanced", 1, "Fine Arts", "9-12", "fa", {"t": "art1", "lv": "ADV", "p": "Art"}),
    ("ceram", "Art Ceramics 1 – 3", 1, "Fine Arts", "10-12", "fa", {"pre": ["art1"], "rep": 1, "p": "Art"}),
    ("drawing", "Art Drawing 1 – 3", 1, "Fine Arts", "10-12", "fa", {"pre": ["art1"], "rep": 1, "p": "Art"}),
    ("painting", "Art Painting 1 – 3", 1, "Fine Arts", "10-12", "fa", {"pre": ["art1"], "rep": 1, "p": "Art"}),
    ("sculpt", "Art Sculpture 1 – 3", 1, "Fine Arts", "10-12", "fa", {"pre": ["art1"], "rep": 1, "p": "Art"}),
    ("apdraw", "AP Studio Art: Drawing", 1, "Fine Arts", "11-12", "fa", {"lv": "AP", "pre": ["art1"], "p": "Art"}),
    ("arthista", "Art History Advanced", 1, "Fine Arts", "9-12", "fa", {"lv": "ADV"}),
    ("aparthist", "AP Art History", 1, "Fine Arts", "10-12", "fa", {"lv": "AP"}),
    ("dance1", "Dance 1", 1, "Fine Arts", "9-12", "fa|pe", {"t": "dance1", "p": "Dance", "note": "Counts as Fine Arts or PE"}),
    ("dance2", "Dance 2, 3, 4", 1, "Fine Arts", "10-12", "fa|pe", {"pre": ["dance1"], "rep": 1, "p": "Dance", "note": "Counts as Fine Arts or PE"}),
    ("drillprep", "Drill Team Prep 1-4", 1, "Fine Arts", "9-12", "fa|pe", {"rep": 1, "p": "Dance", "note": "Counts as Fine Arts or PE"}),
    ("band", "Band", 1, "Fine Arts", "9-12", "fa|pe:0.5", {"rep": 1, "p": "Band", "note": "Marching band in the fall can count as PE"}),
    ("jazz", "BAND Jazz 1-4", 1, "Fine Arts", "9-12", "fa", {"rep": 1, "p": "Band"}),
    ("choir", "Choir", 1, "Fine Arts", "9-12", "fa", {"rep": 1, "p": "Choir"}),
    ("apmusic", "AP Music Theory", 1, "Fine Arts", "10-12", "fa", {"lv": "AP"}),
    ("theatre1", "Theatre Arts 1", 1, "Fine Arts", "9-12", "fa", {"t": "th1", "p": "Theatre"}),
    ("theatre2", "Theatre Arts 2-4", 1, "Fine Arts", "10-12", "fa", {"pre": ["th1"], "rep": 1, "p": "Theatre"}),
    ("techth", "Technical Theatre 1 – 4", 1, "Fine Arts", "9-12", "fa", {"rep": 1, "p": "Theatre"}),
    ("musicalth", "Musical Theatre 1-4", 1, "Fine Arts", "9-12", "fa", {"rep": 1, "p": "Theatre"}),
    # General electives
    ("avid", "AVID", 1, "General Electives", "9-12", "", {"rep": 1}),
    ("pals", "Peer Assistance and Leadership", 1, "General Electives", "11-12", "", {}),
    ("crep", "College Readiness Exam Prep", 0.5, "General Electives", "11-12", "", {}),
    ("latearr", "Junior / Senior Release (no credit)", 0, "General Electives", "11-12", "", {"rep": 1, "note": "1st or 9th period off; juniors and seniors (guide p.99)"}),
]

# ---------- CTE: programs of study (pages from the guide's table of contents) ----------
PROGRAMS = [  # (first page, last page, program, endorsement)
    (108, 110, "Animal Science", "BI"), (111, 112, "Welding & Trades", "BI"), (113, 114, "Plant Science", "BI"),
    (115, 116, "Audio Video Production", "BI"), (117, 118, "Graphic Design & Illustration", "BI"),
    (119, 120, "Video Game Design", "BI"), (121, 122, "Yearbook", "BI"), (123, 125, "Accounting & Financial Services", "BI"),
    (126, 128, "Business Management", "BI"), (129, 131, "Marketing & Sales", "BI"), (132, 133, "Teaching & Training", "PS"),
    (134, 137, "Diagnostic & Therapeutic Services", "PS"), (138, 139, "Exercise Science & Wellness", "PS"),
    (140, 141, "Culinary Arts", "BI"), (142, 144, "Travel, Tourism & Attractions", "BI"), (145, 146, "Networking Systems", "BI"),
    (147, 148, "Cybersecurity", "STEM"), (149, 150, "Programming & Software Development", "STEM"),
    (151, 152, "Law Enforcement Services", "PS"), (153, 154, "Drone – Unmanned Vehicles", "STEM"),
    (155, 157, "Engineering", "STEM"), (158, 159, "Robotics", "STEM"), (160, 161, "Automotive & Collision Repair", "BI"),
]
SKIP = re.compile(r"\b(M|A)$|Second Time|^Professional Communications$")

def slug(name):
    s = re.sub(r"[^a-z0-9 ]", "", name.lower())
    words = [w for w in s.split() if w not in {"and", "of", "the", "in", "for", "with", "a"}]
    return "".join(w[:4] for w in words)[:16]

core_names = {c[1] for c in CORE}
rows, by_name, ids = [], {}, set()
for cid, name, credit, dept, grades, counts, ex in CORE:
    g = grades_of(name)
    ex = dict(ex)
    if g and g != grades:
        grades, ex["gc"] = g, 1
    rows.append([cid, name, credit_of(name, credit), dept, grades, counts, ex])
    ids.add(cid)

programs = {}  # program -> ordered course ids
for e in SRC:
    if e["section"] != "CTE":
        continue
    name = clean(e["name"])
    prog = next(((p, en) for a, b, p, en in PROGRAMS if a <= e["page"] <= b), None)
    if not name or SKIP.search(name) or not prog or len(name) > 70:
        continue
    core_id = next((c[0] for c in CORE if c[1] == name), None)
    cid = core_id or by_name.get(name)
    if core_id:
        pass  # a core course that is also a step of this program (AP CS Principles, Forensic Science, ...)
    if not cid:
        cid = slug(name)
        while cid in ids:
            cid += "x"
        ids.add(cid)
        by_name[name] = cid
        g = grades_of(name) or ("11-12" if re.search(r"Practicum|Career Preparation", name) else "9-12")
        credit = e.get("credits") or (2 if re.search(r"Practicum|Career Preparation", name) else 1)
        ex = {"p": [prog[0]]}
        if grades_of(name):
            ex["gc"] = 1
        if re.search(r"Practicum|Capstone|Career Preparation", name):
            ex["L3"] = 1
        if re.search(r"^AP |\bAP\b", name):
            ex["lv"] = "AP"
        if e.get("prereq") and e["prereq"].lower() not in {"none", ""}:
            ex["note"] = "Prerequisite: " + e["prereq"][:120]
        rows.append([cid, name, credit, "CTE – " + prog[0], g, "", ex])
    else:
        row = next(r for r in rows if r[0] == cid)
        have = row[6].get("p") or []
        have = [have] if isinstance(have, str) else have
        if prog[0] not in have:
            row[6]["p"] = have + [prog[0]]
    programs.setdefault(prog[0], [])
    if cid not in programs[prog[0]]:
        programs[prog[0]].append(cid)

for r in rows:  # compact one-pathway lists
    if isinstance(r[6].get("p"), list) and len(r[6]["p"]) == 1:
        r[6]["p"] = r[6]["p"][0]

PATHWAYS = {p: en for _, _, p, en in PROGRAMS}
PATHWAYS.update({"Art": "AH", "Dance": "AH", "Band": "AH", "Choir": "AH", "Theatre": "AH"})

def js(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))

out = ROOT / "public/districts/gcisd"
out.mkdir(exist_ok=True)
with open(out / "courses.js", "w", encoding="utf-8") as f:
    f.write("// GCISD course catalog, built by docs/districts/gcisd/build.py from the GCISD 2026-2027 High School Course\n"
            "// Selection Guide (revised 4.30.26). Don't edit by hand: change build.py and run it again.\n"
            "// Same row format as public/courses.js: [id, name, credit, department, \"gmin-gmax\", counts, extras].\n")
    f.write("const COURSES = [\n" + ",\n".join("  " + js(r) for r in rows) + ",\n];\n")
    f.write("const PATHWAYS = " + js(PATHWAYS) + ";\n")
    f.write("// GCISD summer school: one credit per session, core and electives on a fee basis (guide p.23). Its course list\n"
            "// isn't in the guide, so no course is marked as offered in summer; summer courses show a counselor reminder.\n")
    f.write("const SUMMER_MIN = {};\nconst SUMMER_PRE = {};\nconst SUMMER_IDS = new Set();\n")
    f.write("const SEARCH_WORDS = " + js({"apcsp": "coding programming computers", "apcsa": "coding programming java", "cs3": "coding programming",
            "videgamedesi": "games", "robo1": "robots", "culiarts": "cooking chef",
            "mediterm": "doctor nurse medicine", "lawenfo1": "police", "grapdesiillu1": "art design", "audivideprod1": "film video",
            "aphug": "geography", "lfw": "gym", "athletics": "sports", "latearr": "late arrival early release"}) + ";\n")

# ---------- interests: GCISD programs of study as Pathfinder pathways ----------
INTEREST_PROGRAMS = [
    ("cs", "💻", "Computer Science", "STEM", "Coding, apps, cybersecurity and how computers and networks work.",
     ["Programming & Software Development", "Cybersecurity", "Networking Systems"], [("apcsa", "Java programming; can count as Math or World Language"), ("calcab", "Most CS majors need calculus")]),
    ("eng", "⚙️", "Engineering", "STEM", "Designing, building and testing things, from robots to drones.",
     ["Engineering", "Robotics", "Drone – Unmanned Vehicles"], [("apphys1", "Physics is the base of engineering"), ("calcab", "Engineering majors need calculus")]),
    ("stem", "🔬", "Science & Math (STEM)", "STEM", "Lab science, math and research.",
     [], [("apbio", "College-level biology"), ("apchem", "College-level chemistry"), ("apphys1", "College-level physics"), ("calcab", "College-level math"), ("apstat", "Data and statistics, useful in every science")]),
    ("biz", "📈", "Business", "BI", "Running a business, marketing, money and finance.",
     ["Business Management", "Marketing & Sales", "Accounting & Financial Services"], [("finmath", "Money math, counts as a Math credit"), ("apmicro", "College-level economics, counts as Economics")]),
    ("health", "🩺", "Health & Medicine", "PS", "Medicine, nursing, sports medicine and health careers.",
     ["Diagnostic & Therapeutic Services", "Exercise Science & Wellness"], [("anat", "How the body works, a science credit"), ("apbio", "College-level biology for pre-med")]),
    ("art", "🎨", "Art, Design & Media", "AH", "Art, graphic design, film, photography and game design.",
     ["Graphic Design & Illustration", "Audio Video Production", "Video Game Design"], [("art1", "Counts as Fine Arts"), ("apdraw", "Builds a portfolio for art school")]),
    ("law", "⚖️", "Law & Government", "PS", "Law, public safety, government and debate.",
     ["Law Enforcement Services"], [("apgov", "College-level government"), ("debate1", "Speaking and argument")]),
]
GRADE_OF = {r[0]: int(r[4].split("-")[0]) for r in rows}
interests = []
for key, icon, label, endorse, blurb, progs, extras in INTEREST_PROGRAMS:
    paths = []
    for p in progs:
        seq = list(programs.get(p, []))
        if p == "Programming & Software Development" and "apcsa" not in seq:  # the guide's sequence: CSP -> CSA -> CS 3
            seq.insert(seq.index("apcsp") + 1 if "apcsp" in seq else 0, "apcsa")
        steps, used = [], set()
        for cid in seq[:4]:
            g = max(9, GRADE_OF.get(cid, 9))
            while g in used and g < 12:
                g += 1
            used.add(g)
            steps.append({"g": g, "ids": [cid]})
        if steps:
            paths.append({"name": p, "steps": steps})
    interests.append({"key": key, "icon": icon, "label": label, "endorse": endorse, "blurb": blurb, "paths": paths,
                      "extras": [{"id": x, "g": max(9, GRADE_OF.get(x, 11)), "why": why} for x, why in extras if x in GRADE_OF]})
with open(out / "interests.js", "w", encoding="utf-8") as f:
    f.write("// GCISD interests: each pathway is a GCISD CTE program of study in the guide's order (2026-27 Course Selection\n"
            "// Guide pp.108-161), built by docs/districts/gcisd/build.py. Don't edit by hand.\n")
    f.write("const INTERESTS = " + json.dumps(interests, ensure_ascii=False, indent=1) + ";\n")
print(f"{len(rows)} courses, {len(programs)} programs, {len(interests)} interests -> public/districts/gcisd/")
