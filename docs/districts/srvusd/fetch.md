# SRVUSD (San Ramon Valley Unified, California): sources

Fetched December 30, 2026, for the 2026-27 school year. No 2027-28 catalog was published yet.

## Course catalog: `schoolinks-2026-27.json`

SRVUSD's "High School Course Catalog 2026-27 Website" link (on
https://www.srvusd.net/Students-and-Families/Resources/Course-Catalog-MiddleHigh/) opens its SchooLinks catalog: https://app.schoolinks.com/course-catalog/san-ramon-valley-unified. The page is
built in the browser from a public JSON API. The saved file is that API's course list, fetched once per high school and
merged by course: 299 course numbers, each with the fields SchooLinks gives (`name`, `course_id`, `credits`, `length`,
`grades_eligible`, `description`, `subject`, `requirement_notes`, `tags` with the UC/CSU a–g area, `prereq_description`)
plus `schools`, the schools whose list includes it.

```
https://app.schoolinks.com/api/v3/cp-courses/course/?district=san-ramon-valley-unified&has_grades=true
  &include_pages=false&offered_in_school=true&ordering=&page=N&page_size=100&requestable_by_student=true&schools=<pk>
```

| School | SchooLinks pk | Course numbers |
| --- | --- | --- |
| California High (CHS) | 74984 | 155 |
| Dougherty Valley High (DVHS) | 74977 | 164 |
| Monte Vista High (MVHS) | 74978 | 179 |
| San Ramon Valley High (SRVHS) | 74980 | 144 |
| Del Amigo High (DAHS, continuation) | 74983 | 19 |
| Venture (VS, independent study) | 74981 | 29 |

Several courses have one course number per campus (e.g. AP Computer Science A: `ROC*AP` at CHS/DVHS/MVHS, `VAC*AP` at
SRVHS). `build.py` merges rows with the same name, credits and subject, so CourseLocker has 272 courses.
`availability.md` (written by `build.py`) lists which schools offer each one.

SchooLinks also lists CTE pathways (Digital Media, Performing Arts, Business, Culinary, Education, Engineering,
Biomedical, Sports Medicine, Child Development, Computer Science, Automotive), but their course steps couldn't be read;
`interests.js` builds the sequences from the courses' prerequisites and the schools that offer them.

## Rules (in the registry's SRVUSD entry)

- Graduation requirements (220 credits): SRVUSD's graduation requirements page and the 2024-25 high school course
  catalog (the last one published as a document). English 40, History/Social Science 35 (Ethnic Studies, or World
  Geography before the Class of 2029; World History, US History, American Government, Economics), Math 20 including
  Algebra 1, Science 20 (10 life + 10 physical), World Language / Visual & Performing Arts / CTE 20 (10 in two of the
  three), PE 20 (PE 9 in 9th grade), Health 5, additional 60.
- The day: "Students may choose to take 5, 6 or 7 on-campus courses."
- GPA: Honors and AP courses are weighted (+1, so 5.0) with a C- or better; Accelerated and Advanced courses are not.
- Middle school: Algebra 1 and World Language 1A/1B (level I) can be taken; they don't earn high school credit.
- Outside and summer courses: up to 40 outside credits in all, 20 a year and 20 a subject; a 1–2 unit college course
  counts 5 credits, 3 or more units 10; done through the Summer Advancement application. SRVUSD's summer list isn't in
  CourseLocker, so every summer course gets a reminder to check approval.
- UC/CSU a–g: 15 year-long courses, 11 by the end of 11th grade, a C or better (from the catalog's a–g section).

Re-check these against the 2027-28 catalog when it's published, and re-fetch the course lists (offerings change by
school every year), then run `python3 -I docs/districts/srvusd/build.py` and bump SRVUSD's `v` in the registry.
