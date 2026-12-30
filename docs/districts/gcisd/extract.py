"""Pulls every course entry out of GCISD's High School Course Selection Guide (text from `pdftotext` without -layout).

Usage:  pdftotext -f 29 -l 181 <guide.pdf> courses.txt
        python3 -I docs/districts/gcisd/extract.py courses.txt docs/districts/gcisd/courses-2026-27.json

Each entry in the guide reads:
    <Course name, one or more lines>
    (<Level>)                       e.g. (Standard), (Advanced), (AP), (Dual Credit), (CTE), (Local Credit)
    Course No. <number>
    Semesters: <n>; Credits: <c> [(...)]
    Prerequisite(s): <text, may run on>
    [Grades: 9-12] / [Grade Placement: ...]
    <description>
The section (English, Math, ...) comes from the guide's table of contents (printed page ranges), passed in as
the page footer numbers that pdftotext keeps as lines of their own.
"""
import json
import re
import sys

SECTIONS = [  # (first printed page, section) from the guide's table of contents
    (29, "English"), (47, "Math"), (59, "Science"), (75, "Social Studies"), (91, "World Languages"),
    (95, "General Electives"), (99, "Local and No Credit"), (100, "College Programs"), (105, "AP List"),
    (108, "CTE"), (162, "PE, Health and Athletics"), (166, "Fine Arts"),
]
NOISE = re.compile(r"All information in the course guide is subject to change")


def section_for(page):
    name = SECTIONS[0][1]
    for first, sec in SECTIONS:
        if page >= first:
            name = sec
    return name


def main(src, out):
    lines = [l.rstrip() for l in open(src, encoding="utf-8")]
    page = 29
    pages = []  # printed page of each line
    for l in lines:
        if re.fullmatch(r"\s*\d{2,3}\s*", l) and 29 <= int(l) <= 181:
            page = int(l) + 1  # the number is the footer of the page that just ended
        pages.append(page)

    entries = []
    for i, l in enumerate(lines):
        m = re.match(r"\s*Course No\.?\s*(.+)$", l)
        if not m:
            continue
        # Above "Course No." (skipping a page break: blank lines, the footer note, the page number): "(<offering>)",
        # then the course name: short lines that don't end like a sentence. The text has no blank line between the
        # description above and the name, so a long or sentence-ending line ends the name.
        skip = lambda t: not t.strip() or NOISE.search(t) or re.fullmatch(r"\s*\d{1,3}\s*", t)
        j = i - 1
        while j >= 0 and skip(lines[j]):
            j -= 1
        level = ""
        if re.fullmatch(r"\s*\(.+\)\s*", lines[j]):
            level = lines[j].strip()[1:-1]
            j -= 1
            while j >= 0 and skip(lines[j]):
                j -= 1
        titleish = lambda t: 0 < len(t) <= 75 and not re.search(r"[.:;,]$", t) and not re.match(r"(\d+\)|[-•●o] |Prerequisite|Semesters|Course No|Grade|Recommended|Required)", t) \
            and not (t[0].islower())
        name_lines = []
        while j >= 0 and titleish(lines[j].strip()) and len(name_lines) < 2:
            name_lines.insert(0, lines[j].strip())
            j -= 1
        name = re.sub(r"\s+", " ", " ".join(name_lines)).strip()
        e = {"name": name, "level": level, "courseNo": m.group(1).strip(), "page": pages[i], "section": section_for(pages[i])}
        # fields after "Course No."
        k = i + 1
        desc = []
        while k < len(lines) and k < i + 40:
            t = lines[k].strip()
            if re.match(r"Course No\.?", t):
                break
            sm = re.match(r"Semesters?:\s*([\d.]+)\s*;?\s*Credits?:\s*([\d.]+)(.*)", t)
            if sm:
                e["semesters"], e["credits"], extra = float(sm.group(1)), float(sm.group(2)), sm.group(3).strip()
                if extra:
                    e["creditNote"] = extra
            elif re.match(r"(Prerequisites?|Recommended|Required)\s*:", t):
                pre = re.sub(r"^(Prerequisites?|Recommended|Required)\s*:\s*", "", t)
                if "prereq" in e:
                    pre = e["prereq"] + "; " + pre
                while k + 1 < len(lines) and lines[k + 1].strip() and not re.match(r"(Grades?|Grade Placement|Corequisite|Note)", lines[k + 1].strip()) \
                        and len(pre) < 160 and not lines[k + 1].strip()[0].isupper():
                    k += 1
                    pre += " " + lines[k].strip()
                e["prereq"] = pre
            elif re.match(r"(Grades?|Grade Placement)\s*:", t):
                e["grades"] = re.sub(r"^(Grades?|Grade Placement)\s*:\s*", "", t)
            elif re.match(r"Corequisite", t):
                e["coreq"] = re.sub(r"^Corequisites?:\s*", "", t)
            elif t and not NOISE.search(t) and not re.fullmatch(r"\d{1,3}", t) and "prereq" in e:
                desc.append(t)
                if len(" ".join(desc)) > 280:
                    break
            k += 1
        if desc:
            e["about"] = re.sub(r"\s+", " ", " ".join(desc))[:300]
        entries.append(e)
    json.dump(entries, open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{len(entries)} entries -> {out}")


if __name__ == "__main__":
    main(*sys.argv[1:3])
