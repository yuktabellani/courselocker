// Frisco ISD high school course list, compiled from BOTH the 2026-2027 and 2027-2028 FISD High School Academic Guides
// (Endorsement Pathways, Course Options for Meeting Graduation Requirements, New Courses, CTE credit tables,
// Collin College dual credit table, Collin EDGE and UNT NOW!). Courses only in one guide say so in their note.
// Always confirm availability, prerequisites and credit in the official FISD Course Catalog.
//
// Row format: [id, name, credit, department, grades, counts, extras]
//  counts: requirement buckets a course can fill, "|" separated, optional ":max" cap
//          (eng, math, sci, ss, fa, speech, health, tech, wl, pe). Empty = elective only.
//  extras: t = tags (used for required-course checks and prerequisites)
//          pre = any one of these tags must be in an earlier year
//          lv = AP | IB | DC | ADV | GT    eoc = EOC exam name    p = endorsement pathway(s)
//          L3 = level 3/4 course in its pathway   lang = world language   rep = can repeat
//          ms = may be taken in middle school   parts = credit split across subjects
//          gc = grade range is stated in the FISD guide (others are typical ranges, shown as "usually")
//          cls = only for this graduating class (e.g. UNT NOW! is Class of 2027 only)
//          note = short note shown in the picker

const COURSES = [
  // ---------------- English ----------------
  ["eng1","English I",1,"English","9","eng",{t:"e1",eoc:"English I"}],
  ["eng1a","English I Advanced",1,"English","9","eng",{t:"e1",lv:"ADV",eoc:"English I"}],
  ["gthum1","GT Humanities I (English I Advanced)",1,"English","9","eng",{t:"e1",lv:"GT",eoc:"English I",note:"GT students · English I credit; begins the 2-year world history study for the AP World History exam"}],
  ["eng2","English II",1,"English","10","eng",{t:"e2",pre:["e1"],eoc:"English II"}],
  ["eng2a","English II Advanced",1,"English","10","eng",{t:"e2",lv:"ADV",pre:["e1"],eoc:"English II"}],
  ["gthum2","GT Humanities II (AP World History)",1,"Social Studies","10","ss",{t:"wh",lv:"AP",note:"GT students · counts as World History; still take English II separately"}],
  ["eng3","English III",1,"English","11","eng",{t:"e3",pre:["e2"]}],
  ["aplang","AP English Language & Composition",1,"English","11-12","eng",{t:"e3",lv:"AP",pre:["e2"]}],
  ["gtamst","GT American Studies (AP Lang + AP US History)",2,"English","11","",{t:["e3","ush"],lv:"GT",pre:["e2"],eoc:"US History",parts:[{o:"eng",c:1},{o:"ss",c:1}],note:"GT identified students"}],
  ["dceng3","DC Composition I & II (Collin ENGL 1301/1302)",1,"English","11-12","eng",{t:"e3",lv:"DC",pre:["e2"],note:"Counts as English III or IV"}],
  ["ibeng1","IB English Lang & Lit HL I (FHS)",1,"English","11","eng",{t:"e3",lv:"IB",pre:["e2"]}],
  ["eng4","English IV",1,"English","12","eng",{t:"e4",pre:["e3"]}],
  ["aplit","AP English Literature & Composition",1,"English","12","eng",{t:"e4",lv:"AP",pre:["e3"]}],
  ["dceng4","DC World Literature I & II (Collin ENGL 2332/2333)",1,"English","12","eng",{t:"e4",lv:"DC",pre:["e3"],note:"Counts as English IV"}],
  ["ibeng2","IB English Lang & Lit HL II (FHS)",1,"English","12","eng",{t:"e4",lv:"IB",pre:["e3"]}],
  ["crela","College Readiness ELAR",1,"English","12","eng",{t:"e4",pre:["e3"],note:"For seniors who need it"}],
  ["creative","Creative Writing",1,"English","10-12","",{}],
  ["journ","Journalism",1,"English","9-12","tech",{t:"journ",p:["Adv Journalism – Newspaper","Adv Journalism – Yearbook"]}],
  ["journa","Journalism Advanced",1,"English","9-12","tech",{t:"journ",lv:"ADV",p:["Adv Journalism – Newspaper","Adv Journalism – Yearbook"]}],
  ["photoj","Photojournalism",1,"English","9-12","tech",{t:"journ",p:["Adv Journalism – Yearbook"],note:"Campuses without Yearbook & Commercial Photography"}],
  ["news1","Newspaper I",1,"English","10-12","",{t:"news1",pre:["journ"],p:"Adv Journalism – Newspaper"}],
  ["news2","Newspaper II",1,"English","11-12","",{t:"news2",pre:["news1"],p:"Adv Journalism – Newspaper"}],
  ["news3","Newspaper III",1,"English","12","",{pre:["news2"],p:"Adv Journalism – Newspaper",L3:1}],
  ["yb1","Yearbook I",1,"English","10-12","",{t:"yb1",pre:["journ"],p:"Adv Journalism – Yearbook"}],
  ["yb2","Yearbook II",1,"English","11-12","",{t:"yb2",pre:["yb1"],p:"Adv Journalism – Yearbook"}],
  ["yb3","Yearbook III",1,"English","12","",{pre:["yb2"],p:"Adv Journalism – Yearbook",L3:1}],
  ["debate1","Debate I",1,"English","9-12","speech",{t:"deb1",p:"Adv Journalism – Debate"}],
  ["debate2","Debate II",1,"English","10-12","speech",{t:"deb2",pre:["deb1"],p:"Adv Journalism – Debate"}],
  ["debate3","Debate III",1,"English","11-12","speech",{t:"deb3",pre:["deb2"],p:"Adv Journalism – Debate",L3:1}],
  ["advps","Advanced Public Speaking (4th year Debate)",1,"English","12","speech",{pre:["deb3"],p:"Adv Journalism – Debate",L3:1}],

  // ---------------- Math ----------------
  ["alg1","Algebra I",1,"Math","9","math",{t:"alg1",eoc:"Algebra I",ms:1}],
  ["alg1a","Algebra I Advanced",1,"Math","9","math",{t:"alg1",lv:"ADV",eoc:"Algebra I",ms:1}],
  ["geo","Geometry",1,"Math","9-12","math",{t:"geo",pre:["alg1"]}],
  ["geoa","Geometry Advanced",1,"Math","9-12","math",{t:"geo",lv:"ADV",pre:["alg1"],ms:1}],
  ["algr","Algebraic Reasoning",1,"Math","9-12","math",{pre:["alg1"]}],
  ["alg2","Algebra II",1,"Math","9-12","math",{t:"alg2",pre:["alg1"],note:"Geometry is usually taken before or alongside, but it isn't required first"}],
  ["alg2a","Algebra II Advanced",1,"Math","9-12","math",{t:"alg2",lv:"ADV",pre:["alg1"],note:"Geometry is usually taken before or alongside, but it isn't required first"}],
  ["precal","Pre-Calculus",1,"Math","10-12","math",{t:"precal",pre:["alg2"]}],
  ["appre","AP Precalculus",1,"Math","9-12","math",{t:"precal",lv:"AP",pre:["alg2"]}],
  ["apstat","AP Statistics",1,"Math","10-12","math",{lv:"AP",pre:["alg2"]}],
  ["stat","Statistics",1,"Math","10-12","math",{pre:["alg2"]}],
  ["dcalg","DC College Algebra (Collin MATH 1314)",0.5,"Math","11-12","math",{lv:"DC",pre:["alg2"],note:"One semester"}],
  ["dcstat","DC Elementary Statistical Methods (Collin MATH 1342)",0.5,"Math","11-12","math",{lv:"DC",pre:["alg2"],note:"One semester"}],
  ["dcprecal","DC Pre-Calculus Math (Collin MATH 2412)",0.5,"Math","11-12","math",{t:"precal",lv:"DC",pre:["alg2"],note:"One semester"}],
  ["dccalc","DC Calculus I (Collin MATH 2413)",0.5,"Math","11-12","math",{t:"calc",lv:"DC",pre:["precal"],note:"One semester"}],
  ["apcalcab","AP Calculus AB",1,"Math","10-12","math",{t:"calc",lv:"AP",pre:["precal"]}],
  ["apcalcbc","AP Calculus BC",1,"Math","10-12","math",{t:["calc","bc"],lv:"AP",pre:["precal"]}],
  ["multivar","Multivariable Calculus",1,"Math","11-12","math",{gc:1,pre:["bc"],note:"For students who finished AP Calculus BC"}],
  ["crmath","College Readiness Math",1,"Math","12","math",{pre:["alg2"],note:"For seniors who need it"}],

  // ---------------- Science ----------------
  ["bio","Biology",1,"Science","9","sci",{t:"bio",eoc:"Biology"}],
  ["bioa","Biology Advanced",1,"Science","9","sci",{t:"bio",lv:"ADV",eoc:"Biology"}],
  ["ipc","Integrated Physics & Chemistry (IPC)",1,"Science","9-10","sci",{t:"ipc"}],
  ["chem","Chemistry",1,"Science","9-12","sci",{t:"chem",pre:["alg1"]}],
  ["chema","Chemistry Advanced",1,"Science","9-12","sci",{t:"chem",lv:"ADV",pre:["alg1"]}],
  ["phys","Physics",1,"Science","10-12","sci",{t:"phys",pre:["alg1"]}],
  ["apphys1","AP Physics 1",1,"Science","10-12","sci",{t:"phys",lv:"AP",pre:["geo"]}],
  ["apphys2","AP Physics 2",1,"Science","10-12","sci",{lv:"AP",pre:["phys"]}],
  ["apphysc","AP Physics C",1,"Science","11-12","sci",{lv:"AP",pre:["phys"]}],
  ["ibphys","IB Physics (FHS)",1,"Science","11-12","sci",{t:"phys",lv:"IB",pre:["chem"]}],
  ["apbio","AP Biology",1,"Science","10-12","sci",{lv:"AP",pre:["chem"]}],
  ["ibbio","IB Biology (FHS)",1,"Science","11-12","sci",{lv:"IB",pre:["chem"]}],
  ["apchem","AP Chemistry",1,"Science","10-12","sci",{lv:"AP",pre:["chem"]}],
  ["envsci","Environmental Science",1,"Science","9-12","sci",{pre:["bio"]}],
  ["envsys","Environmental Systems",1,"Science","11-12","sci",{gc:1,note:"Offered in FISD summer school (rising 11th–12th grade)"}],
  ["apenv","AP Environmental Science",1,"Science","9-12","sci",{lv:"AP",pre:["bio"]}],
  ["earth","Earth & Space Systems Science",1,"Science","10-12","sci",{pre:["chem","phys"]}],
  ["anat","Anatomy & Physiology",1,"Science","10-12","sci",{pre:["bio"],p:"Health Science"}],
  ["dcbio","DC Biology for Science Majors I & II (Collin BIOL 1406/1407)",1,"Science","11-12","sci",{lv:"DC",pre:["bio"],note:"Counts as a 4th science"}],
  ["dcbionm","DC Biology for Non-Science Majors I & II (Collin BIOL 1408/1409)",1,"Science","11-12","sci",{lv:"DC",pre:["bio"],note:"Counts as a 4th science"}],
  ["aquatic","Aquatic Science",1,"Science","10-12","sci",{pre:["bio"]}],
  ["astro","Astronomy",1,"Science","11-12","sci",{pre:["bio"]}],

  // ---------------- Social Studies ----------------
  ["wg","World Geography",1,"Social Studies","9","ss",{t:"wg"}],
  ["aphg","AP Human Geography",1,"Social Studies","9-12","ss",{t:"wg",lv:"AP"}],
  ["wh","World History",1,"Social Studies","10","ss",{t:"wh"}],
  ["apwh","AP World History",1,"Social Studies","10-12","ss",{t:"wh",lv:"AP"}],
  ["ush","US History",1,"Social Studies","11","ss",{t:"ush",eoc:"US History"}],
  ["apush","AP US History",1,"Social Studies","11","ss",{t:"ush",lv:"AP",eoc:"US History"}],
  ["dcush","DC US History I & II (Collin HIST 1301/1302)",1,"Social Studies","11","ss",{t:"ush",lv:"DC",eoc:"US History"}],
  ["ibhist","IB History of the Americas HL (FHS)",1,"Social Studies","11","ss",{t:"ush",lv:"IB",eoc:"US History"}],
  ["gov","US Government",0.5,"Social Studies","12","ss",{t:"gov"}],
  ["apgov","AP US Government",0.5,"Social Studies","12","ss",{t:"gov",lv:"AP"}],
  ["dcgov","DC Federal Government (Collin GOVT 2305)",0.5,"Social Studies","12","ss",{t:"gov",lv:"DC"}],
  ["gtapgov","GT AP Government (project-based hybrid)",1,"Social Studies","12","ss",{gc:1,t:"gov",lv:"AP",note:"GT students · highlighted in the 26-27 guide"}],
  ["dctxgov","DC Texas Government (Collin GOVT 2306)",0.5,"Social Studies","12","",{lv:"DC",note:"Counts as an elective"}],
  ["eco","Economics",0.5,"Social Studies","12","ss",{t:"eco"}],
  ["apeco","AP Macroeconomics",0.5,"Social Studies","12","ss",{t:"eco",lv:"AP"}],
  ["dceco","DC Principles of Microeconomics (Collin ECON 2302)",0.5,"Social Studies","12","ss",{t:"eco",lv:"DC"}],
  ["psych","Psychology",0.5,"Social Studies","10-12","ss",{}],
  ["appsych","AP Psychology w/ Social Studies Research (full year)",1,"Social Studies","10-12","ss",{lv:"AP"}],
  ["dcpsych","Dual Credit Psychology",0.5,"Social Studies","11-12","ss",{lv:"DC"}],
  ["socio","Sociology",0.5,"Social Studies","10-12","ss",{}],
  ["dcsoc","DC Introduction to Sociology (Collin SOCI 1301)",0.5,"Social Studies","11-12","",{lv:"DC",note:"Counts as an elective"}],
  ["apeuro","AP European History",1,"Social Studies","10-12","ss",{lv:"AP"}],
  ["apaas","AP African American Studies (Frisco Flex)",1,"Social Studies","10-12","ss",{gc:1,lv:"AP"}],
  ["ibpsych","IB Psychology (FHS)",1,"Social Studies","11-12","ss",{lv:"IB"}],
  ["apsem","AP Seminar",1,"Social Studies","10-12","speech",{t:"apsem",lv:"AP",note:"AP Capstone; counts for Speech"}],
  ["apres","AP Research",1,"Social Studies","11-12","",{lv:"AP",pre:["apsem"]}],

  // ---------------- World Languages ----------------
  ...langRows("Spanish","spa",true),
  ...langRows("French","fre",false),
  ...langRows("Chinese (online)","chi",false),
  ...langRows("American Sign Language","asl",false),

  // ---------------- Fine Arts ----------------
  ["art1","Art I",1,"Fine Arts","9-12","fa",{t:"art1",p:"Art",ms:1}],
  ["art1a","Art I Advanced",1,"Fine Arts","9-12","fa",{t:"art1",lv:"ADV",p:"Art"}],
  ["art2","Art II",1,"Fine Arts","10-12","fa",{t:"art2",pre:["art1"],p:"Art"}],
  ["art2a","Art II Advanced",1,"Fine Arts","10-12","fa",{t:"art2",lv:"ADV",pre:["art1"],p:"Art"}],
  ["art2c","Art II – Ceramics",1,"Fine Arts","10-12","fa",{t:"art2",pre:["art1"],p:"Art"}],
  ["art3","Art III",1,"Fine Arts","11-12","fa",{t:"art3",pre:["art2"],p:"Art"}],
  ["art4","Art IV",1,"Fine Arts","12","fa",{pre:["art3"],p:"Art"}],
  ["apdraw","AP Art – Drawing",1,"Fine Arts","10-12","fa",{lv:"AP",pre:["art2"],p:"Art"}],
  ["ap2d","AP Art – 2D Design",1,"Fine Arts","11-12","fa",{lv:"AP",pre:["art2"],p:"Art"}],
  ["ap3d","AP Art – 3D Design",1,"Fine Arts","11-12","fa",{lv:"AP",pre:["art2"],p:"Art"}],
  ["iba","IB Visual Art (FHS)",1,"Fine Arts","11-12","fa",{lv:"IB",pre:["art1"],p:"Art"}],
  ["aparth","AP Art History",1,"Fine Arts","10-12","fa",{lv:"AP",p:"Art"}],
  ["dcart","DC Art Appreciation (Collin ARTS 1301)",0.5,"Fine Arts","11-12","",{lv:"DC",note:"Counts as an elective, not Fine Arts"}],
  ...levelRows("band","Band","Band","fa|pe:0.5",{note:"Fall semester of marching band can count for ½ PE"}),
  ...levelRows("orch","Orchestra","Orchestra","fa"),
  ...levelRows("choir","Choir","Choir","fa"),
  ...levelRows("dance","Dance","Dance","fa|pe",{note:"Counts for Fine Arts or PE"}),
  ...levelRows("drill","Drill Team","Dance","fa|pe",{note:"Counts for Fine Arts or PE"}),
  ...levelRows("theatre","Theatre Arts","Theatre","fa"),
  ...levelRows("tech","Technical Theatre","Theatre","fa"),
  ["thprod1","Theatre Production I",1,"Fine Arts","10-12","fa",{pre:["theatre1"],p:"Theatre"}],
  ["thprod2","Theatre Production II",1,"Fine Arts","11-12","fa",{pre:["theatre1"],p:"Theatre"}],
  ["thprod3","Theatre Production III",1,"Fine Arts","12","fa",{pre:["theatre1"],p:"Theatre"}],
  ["ibmusic","IB Music (FHS)",1,"Fine Arts","11-12","fa",{lv:"IB"}],
  ["mtheory","Music Theory",1,"Fine Arts","10-12","fa",{}],
  ["apmtheory","AP Music Theory",1,"Fine Arts","10-12","fa",{lv:"AP"}],

  // ---------------- PE & Athletics ----------------
  ["athletics","Athletics (team sport)",1,"PE & Athletics","9-12","pe",{rep:1}],
  ["trainer","Athletic Trainer",1,"PE & Athletics","9-12","pe",{t:"trainer",rep:1}],
  ["cheer","Cheerleading",1,"PE & Athletics","9-12","pe",{rep:1}],
  ["guard","Color Guard",1,"PE & Athletics","9-12","pe",{rep:1}],
  ["lfw","Lifetime Fitness & Wellness Pursuits",1,"PE & Athletics","9-12","pe",{}],
  ["lro","Lifetime Recreation & Outdoor Pursuits",1,"PE & Athletics","9-12","pe",{}],
  ["sbla","Skills-Based Lifetime Activities",1,"PE & Athletics","9-12","pe",{}],
  ["sportsmed2","Sports Medicine II",1,"PE & Athletics","10-12","",{gc:1,t:"smed",pre:["trainer"],note:"New in 26-27 guide. Needs outside-of-class clinical hours with school athletes"}],
  ["ocpe","Off-Campus PE",1,"PE & Athletics","9-12","pe",{rep:1,note:"Approved outside program"}],
  ["jrotc1","NJROTC I (LTHS)",1,"PE & Athletics","9-12","pe",{t:"jr1",p:"NJROTC"}],
  ["jrotc2","NJROTC II (LTHS)",1,"PE & Athletics","10-12","pe",{t:"jr2",pre:["jr1"],p:"NJROTC"}],
  ["jrotc3","NJROTC III (LTHS)",1,"PE & Athletics","11-12","pe",{t:"jr3",pre:["jr2"],p:"NJROTC",L3:1}],
  ["jrotc4","NJROTC IV (LTHS)",1,"PE & Athletics","12","pe",{pre:["jr3"],p:"NJROTC",L3:1}],

  // ---------------- Health ----------------
  ["health","Health",0.5,"Health","9-12","health",{ms:1}],

  // ---------------- Technology & Computer Science ----------------
  ["cs1","Computer Science I",1,"Technology & CS","9-12","tech|wl",{lang:"Computer Science",t:"cs1",note:"Can count as Technology or World Language",p:["Cybersecurity","Programming & Software"]}],
  ["cs1a","Computer Science I Advanced",1,"Technology & CS","9-12","tech|wl",{lang:"Computer Science",t:"cs1",note:"Can count as Technology or World Language",lv:"ADV",p:["Cybersecurity","Programming & Software"]}],
  ["apcsp","AP Computer Science Principles",1,"Technology & CS","9-12","tech|wl",{lang:"Computer Science",lv:"AP",note:"Can count as Technology or World Language"}],
  ["apcsa","AP Computer Science A",1,"Technology & CS","9-12","tech|math|wl",{lang:"Computer Science",t:"csa",lv:"AP",pre:["cs1"],p:["Cybersecurity","Programming & Software"],L3:1,note:"Can count as Technology, Math or World Language"}],
  ["cs3","Computer Science III Advanced",1,"Technology & CS","11-12","wl",{lang:"Computer Science",lv:"ADV",note:"Can count as World Language",pre:["csa"],p:"Programming & Software",L3:1}],
  ["mobile","Mobile Application Programming I (CTEC)",1,"Technology & CS","11-12","",{pre:["csa"],p:"Programming & Software",L3:1}],
  ["cyber","Cybersecurity (CTEC)",1,"Technology & CS","10-12","",{pre:["cs1"],p:"Cybersecurity",L3:1}],
  ["compmaint","Computer Maintenance",1,"Technology & CS","9-12","tech",{t:"cm",p:["IT Support & Services","Cybersecurity"]}],
  ["inet1","Internetworking I – CISCO 1 (CTEC)",1,"Technology & CS","10-12","",{t:"inet1",pre:["cm"],p:["IT Support & Services","Cybersecurity"],L3:1}],
  ["inet2","Internetworking II – CISCO 2 & 3 (CTEC, Dual Credit)",1,"Technology & CS","11-12","",{lv:"DC",pre:["inet1"],p:["IT Support & Services","Cybersecurity"],L3:1}],
  ["pracit","Practicum in Information Technology (CTEC)",2,"Technology & CS","12","",{pre:["inet1"],p:"IT Support & Services",L3:1}],
  ["survit","Survey of Information Technology",1,"Technology & CS","9-12","tech",{p:"IT Support & Services",note:"Technology option listed in the 26-27 guide"}],
  ["archcon1","Architecture & Construction I",1,"CTE – Engineering","9-12","tech",{t:"arch1",p:"Architectural Design"}],
  ["archdes2","Architectural Design II (CTEC, work-based)",1,"CTE – Engineering","11-12","",{pre:["arch1"],p:"Architectural Design",L3:1,note:"Needs a Work-Based Learning qualification form"}],
  ["digmedia","Digital Media",1,"Technology & CS","9-12","tech",{t:"dm",p:["Graphic Design","Marketing & Sales","Esports","Fashion Design"]}],
  ["bct","Business Communication & Technologies (BIM I)",1,"Technology & CS","9-12","tech",{t:"bim",p:["Business Management","Entrepreneurship"]}],

  // ---------------- CTE: Agriculture ----------------
  ["safnr","Survey of Agriculture, Food & Natural Resources",1,"CTE – Agriculture","9-12","",{t:"safnr",p:["Agribusiness","Animal Science","Floriculture"]}],
  ["profag","Professional Standards & Communications in Agribusiness",1,"CTE – Agriculture","10-12","speech",{p:"Agribusiness"}],
  ["agmkt","Agribusiness Management & Marketing (CTEC)",1,"CTE – Agriculture","11-12","",{p:"Agribusiness",L3:1}],
  ["smanimal","Small Animal Management & Equine Science",1,"CTE – Agriculture","9-12","",{t:"sma",p:["Animal Science","Veterinary Science"]}],
  ["livestock","Livestock Production",1,"CTE – Agriculture","10-12","",{t:"live",p:["Animal Science","Veterinary Science"]}],
  ["animalsci","Animal Science (CTEC)",1,"CTE – Agriculture","11-12","sci",{pre:["bio"],p:"Animal Science",L3:1}],
  ["vetsci","Veterinary Science (CTEC)",1,"CTE – Agriculture","11-12","",{t:"vet",pre:["sma","live"],p:"Veterinary Science",L3:1}],
  ["pracvet","Practicum in Veterinary Science (CTEC)",2,"CTE – Agriculture","12","",{pre:["vet"],p:"Veterinary Science",L3:1}],
  ["floral1","Floral Design I",1,"CTE – Agriculture","9-12","fa",{t:"flo1",p:"Floriculture"}],
  ["floral2","Floral Design II (CTEC)",1,"CTE – Agriculture","10-12","",{t:"flo2",pre:["flo1"],p:"Floriculture",L3:1}],
  ["pracflor","Practicum in Floriculture & Horticulture (CTEC)",2,"CTE – Agriculture","11-12","",{pre:["flo2"],p:["Floriculture","Horticulture"],L3:1}],
  ["landscape","Landscape Design & Management (CTEC)",0.5,"CTE – Agriculture","10-12","",{p:"Horticulture"}],
  ["turf","Turf Grass Management (CTEC)",0.5,"CTE – Agriculture","9-12","",{gc:1,p:"Horticulture"}],
  ["hortsci","Horticulture Science (CTEC)",1,"CTE – Agriculture","10-12","",{p:"Horticulture"}],
  ["greenhouse","Greenhouse Operation & Production (CTEC)",1,"CTE – Agriculture","11-12","",{p:"Horticulture",L3:1}],
  ["plantsoil","Plant & Soil Science (CTEC)",1,"CTE – Agriculture","11-12","sci",{pre:["bio"],p:"Horticulture",L3:1}],
  ["agmech","Agriculture Mechanics & Metal Technologies",1,"CTE – Agriculture","9-12","",{t:"agm",p:"Ag Mechanics"}],
  ["agstruct","Agricultural Structures Design & Fabrication",1,"CTE – Agriculture","10-12","",{t:"ags",pre:["agm"],p:"Ag Mechanics"}],
  ["agequip","Agricultural Equipment Design & Fabrication",1,"CTE – Agriculture","11-12","",{t:"age",pre:["ags"],p:"Ag Mechanics",L3:1}],
  ["pracagstr","Practicum in Agricultural Structures & Equipment (CTEC)",2,"CTE – Agriculture","12","",{pre:["age"],p:"Ag Mechanics",L3:1}],

  // ---------------- CTE: Arts, AV & Communication ----------------
  ["av1","Audio/Video Production I",1,"CTE – Arts, AV & Communication","9-12","tech",{t:"av1",p:"AV Production"}],
  ["av2","Audio/Video Production II",1,"CTE – Arts, AV & Communication","10-12","",{t:"av2",pre:["av1"],p:"AV Production"}],
  ["pracnews1","Practicum in News Production I / Sports Broadcasting I",2,"CTE – Arts, AV & Communication","11-12","",{t:"pn1",pre:["av2"],p:"AV Production",L3:1}],
  ["pracnews2","Practicum in News Production II / Sports Broadcasting II",2,"CTE – Arts, AV & Communication","12","",{pre:["pn1"],p:"AV Production",L3:1}],
  ["model3d","3D Modeling & Animation",1,"CTE – Arts, AV & Communication","9-12","fa|tech",{t:"m3d",p:["Graphic Design","Animation","Esports"],note:"Counts for Fine Arts or Technology"}],
  ["gd1","Graphic Design & Illustration I (CTEC)",2,"CTE – Arts, AV & Communication","10-12","",{t:"gd1",pre:["dm","m3d"],p:"Graphic Design"}],
  ["gd2","Graphic Design & Illustration II (CTEC)",2,"CTE – Arts, AV & Communication","11-12","",{t:"gd2",pre:["gd1"],p:"Graphic Design",L3:1}],
  ["pracgd","Practicum in Graphic Design & Illustration (CTEC)",2,"CTE – Arts, AV & Communication","12","",{pre:["gd2"],p:"Graphic Design",L3:1}],
  ["anim1","Animation I (CTEC)",2,"CTE – Arts, AV & Communication","10-12","",{t:"an1",pre:["m3d"],p:"Animation"}],
  ["anim2","Animation II (CTEC)",2,"CTE – Arts, AV & Communication","11-12","",{t:"an2",pre:["an1"],p:"Animation",L3:1}],
  ["pracanim","Practicum in Animation (CTEC)",2,"CTE – Arts, AV & Communication","12","",{pre:["an2"],p:"Animation",L3:1}],
  ["esports1","Introduction to Esports",1,"CTE – Arts, AV & Communication","9-12","tech",{t:"es1",p:"Esports"}],
  ["esports2","Esports Management",1,"CTE – Arts, AV & Communication","10-12","",{t:"es2",pre:["es1"],p:"Esports"}],
  ["esports3","Esports Business & Production",1,"CTE – Arts, AV & Communication","11-12","",{pre:["es2"],p:"Esports",L3:1}],
  ["fashion1","Fashion Design I",1,"CTE – Arts, AV & Communication","10-12","",{t:"fd1",p:"Fashion Design"}],
  ["fashion2","Fashion Design II",1,"CTE – Arts, AV & Communication","11-12","",{pre:["fd1"],p:"Fashion Design",L3:1}],
  ["ycp1","Yearbook & Commercial Photography I",1,"CTE – Arts, AV & Communication","9-12","tech",{gc:1,t:"ycp1",p:"Commercial Photography",note:"NEW 27-28 at CHS, LTHS, LSHS, PCHS, WHS"}],
  ["ycp2","Yearbook & Commercial Photography II",1,"CTE – Arts, AV & Communication","10-12","",{gc:1,t:"ycp2",pre:["ycp1"],p:"Commercial Photography",note:"NEW 27-28"}],
  ["ycpp1","Yearbook & Commercial Photography Practicum I",1,"CTE – Arts, AV & Communication","10-12","",{gc:1,t:"ycpp1",pre:["ycp2"],p:"Commercial Photography",L3:1,note:"NEW 27-28"}],
  ["ycpp2","Yearbook & Commercial Photography Practicum II",1,"CTE – Arts, AV & Communication","10-12","",{gc:1,pre:["ycpp1"],p:"Commercial Photography",L3:1,note:"NEW 27-28"}],
  ["profcomm","Professional Communications",0.5,"CTE – Arts, AV & Communication","9-12","speech",{}],

  // ---------------- CTE: Business, Marketing & Finance ----------------
  ["sbmf","Survey of Business, Marketing & Finance",1,"CTE – Business & Finance","9-12","",{t:"sbmf",p:["Accounting & Finance","Marketing & Sales","Business Management","Entrepreneurship"]}],
  ["money","Money Matters",1,"CTE – Business & Finance","10-12","",{p:"Accounting & Finance"}],
  ["banking","Banking & Financial Services",0.5,"CTE – Business & Finance","10-12","",{p:"Accounting & Finance"}],
  ["acct1","Accounting I",1,"CTE – Business & Finance","10-12","",{t:"acc1",p:"Accounting & Finance"}],
  ["acct2","Accounting II (CTEC)",1,"CTE – Business & Finance","11-12","",{pre:["acc1"],p:"Accounting & Finance",L3:1}],
  ["securities","Securities & Investments (CTEC)",1,"CTE – Business & Finance","11-12","",{p:"Accounting & Finance",L3:1}],
  ["entre","Entrepreneurship",1,"CTE – Business & Finance","10-12","",{t:"entre",p:["Entrepreneurship","Marketing & Sales","Agribusiness","Fashion Design","Esports"]}],
  ["incub","INCubatoredu (CHS, EHS, FHS, HHS, LSHS)",1,"CTE – Business & Finance","10-12","",{t:"entre",p:"Entrepreneurship"}],
  ["accel","ACCELeratoredu (CHS, EHS, FHS, HHS, LSHS)",1,"CTE – Business & Finance","11-12","",{pre:["entre"],p:"Entrepreneurship",L3:1}],
  ["sem","Sports & Entertainment Marketing",0.5,"CTE – Business & Finance","9-12","",{t:"mkt",p:"Marketing & Sales"}],
  ["smm","Social Media Marketing",0.5,"CTE – Business & Finance","9-12","",{t:"mkt",p:"Marketing & Sales"}],
  ["fashmkt","Fashion Marketing",1,"CTE – Business & Finance","10-12","",{t:"mkt",p:"Marketing & Sales"}],
  ["advert","Advertising",1,"CTE – Business & Finance","10-12","",{t:"mkt",p:"Marketing & Sales"}],
  ["pracmkt1","Practicum in Marketing I (CTEC, work-based)",2,"CTE – Business & Finance","11-12","",{t:"pm1",p:["Marketing & Sales","Entrepreneurship"],L3:1}],
  ["pracmkt2","Practicum in Marketing II (CTEC, work-based)",2,"CTE – Business & Finance","12","",{pre:["pm1"],p:["Marketing & Sales","Entrepreneurship"],L3:1}],
  ["sportsmgmt","Sports Management (CTEC @WHS)",2,"CTE – Business & Finance","11-12","",{p:"Marketing & Sales",L3:1}],
  ["buslaw","Business Law",1,"CTE – Business & Finance","10-12","",{p:["Business Management","Legal Studies"]}],
  ["bct2","Business Communication & Technologies II (BIM II)",1,"CTE – Business & Finance","10-12","",{pre:["bim"],p:"Business Management",L3:1}],
  ["globalbus","Global Business",0.5,"CTE – Business & Finance","10-12","",{p:["Business Management","Travel & Tourism"]}],
  ["hrm","Human Resources Management (Frisco Flex)",0.5,"CTE – Business & Finance","11-12","",{p:"Business Management",L3:1}],
  ["busmgmt","Business Management (CTEC)",1,"CTE – Business & Finance","11-12","",{p:"Business Management",L3:1,note:"NEW 27-28"}],
  ["interior","Interior Design I",1,"CTE – Business & Finance","10-12","",{}],

  // ---------------- CTE: Hospitality & Culinary ----------------
  ["introcul","Introduction to Culinary Arts",1,"CTE – Hospitality & Culinary","9-12","",{t:"ica",p:"Culinary Arts"}],
  ["cul1","Culinary Arts I (CTEC)",2,"CTE – Hospitality & Culinary","10-12","",{t:"ca1",pre:["ica"],p:"Culinary Arts"}],
  ["cul2","Culinary Arts II (CTEC)",2,"CTE – Hospitality & Culinary","11-12","",{pre:["ca1"],p:"Culinary Arts",L3:1}],
  ["foodsci","Food Science",1,"CTE – Hospitality & Culinary","11-12","sci",{pre:["chem"],p:"Culinary Arts",L3:1}],
  ["sht","Survey of Hospitality & Tourism",1,"CTE – Hospitality & Culinary","9-12","",{t:"sht",p:["Lodging & Resort Mgmt","Travel & Tourism"]}],
  ["hotel","Hotel Management (CTEC)",1,"CTE – Hospitality & Culinary","10-12","",{p:"Lodging & Resort Mgmt"}],
  ["travel","Travel & Tourism Management (CTEC)",1,"CTE – Hospitality & Culinary","10-12","",{p:"Travel & Tourism"}],
  ["hospserv","Hospitality Services (CTEC)",2,"CTE – Hospitality & Culinary","11-12","",{t:"hs",p:["Lodging & Resort Mgmt","Travel & Tourism"],L3:1}],
  ["prachosp","Practicum in Hospitality Services (CTEC)",2,"CTE – Hospitality & Culinary","12","",{pre:["hs"],p:["Lodging & Resort Mgmt","Travel & Tourism"],L3:1}],

  // ---------------- CTE: Education, Health, Law & Public Service ----------------
  ["set","Survey of Education & Training",1,"CTE – Education & Training","9-12","",{t:"set",p:["Early Learning","Teaching & Training"]}],
  ["childdev","Child Development",1,"CTE – Education & Training","10-12","",{t:"cd",p:["Early Learning","Teaching & Training"]}],
  ["childguid","Child Guidance (CTEC)",2,"CTE – Education & Training","11-12","",{t:"cg",pre:["cd"],p:"Early Learning",L3:1}],
  ["pracchild","Practicum in Child Guidance (CTEC)",2,"CTE – Education & Training","12","",{pre:["cg"],p:"Early Learning",L3:1}],
  ["edtrain","Education & Training (CTEC)",2,"CTE – Education & Training","11-12","",{t:"et",pre:["cd"],p:"Teaching & Training",L3:1}],
  ["pracedu","Practicum in Education & Training (CTEC)",2,"CTE – Education & Training","12","",{pre:["et"],p:"Teaching & Training",L3:1}],
  ["medterm","Medical Terminology",1,"CTE – Health Science","9-12","",{t:"mt",p:"Health Science"}],
  ["healthsci","Health Science (full year)",1,"CTE – Health Science","10-12","health",{t:"hsci",pre:["mt"],p:"Health Science",note:"Meets the Health requirement"}],
  ["hsclin","Health Science Clinical (Dual Credit / Internship)",2,"CTE – Health Science","11-12","",{t:"hsc",pre:["hsci"],p:"Health Science",L3:1}],
  ["pathophys","Pathophysiology (CTEC)",1,"CTE – Health Science","11-12","sci",{pre:["bio","chem"],p:"Health Science",L3:1}],
  ["medmicro","Medical Microbiology (CTEC)",1,"CTE – Health Science","11-12","sci",{pre:["bio","chem"],p:"Health Science",L3:1}],
  ["frhc","Future Ready Health Care (work-based)",1,"CTE – Health Science","12","",{pre:["hsci"],p:"Health Science",L3:1,note:"Needs a Work-Based Learning qualification form"}],
  ["pharmacol","Pharmacology (FISD)",2,"CTE – Health Science","12","",{pre:["hsci"],p:"Health Science",L3:1}],
  ["rehab","Rehabilitation Aide (Collin, Dual Credit)",2,"CTE – Health Science","12","",{lv:"DC",pre:["hsci"],p:"Health Science",L3:1}],
  ["scribe","Medical Scribe (Collin, Dual Credit)",2,"CTE – Health Science","12","",{lv:"DC",pre:["hsci"],p:"Health Science",L3:1}],
  ["pharmtech","Pharmacy Technician (Collin, Dual Credit)",2,"CTE – Health Science","12","",{lv:"DC",pre:["hsci"],p:"Health Science",L3:1}],
  ["emt","Emergency Medical Technician (Collin, Dual Credit)",2,"CTE – Health Science","12","",{lv:"DC",pre:["hsci"],p:"Health Science",L3:1}],
  ["prachs","Practicum in Health Science (Collin, Dual Credit)",2,"CTE – Health Science","12","",{lv:"DC",pre:["hsc"],p:"Health Science",L3:1}],
  ["sgpa","Survey of Government & Public Administration (CTEC)",1,"CTE – Law & Public Service","10-12","",{t:"sgpa",p:"Government & Public Admin"}],
  ["polisci","Political Science (CTEC)",1,"CTE – Law & Public Service","10-12","",{p:"Government & Public Admin"}],
  ["diplomacy","Dimensions of Diplomacy (CTEC)",1,"CTE – Law & Public Service","11-12","",{p:"Government & Public Admin",L3:1}],
  ["pracgov","Practicum in Government (CTEC)",2,"CTE – Law & Public Service","12","",{pre:["sgpa"],p:"Government & Public Admin",L3:1}],
  ["slps","Survey of Law, Public Safety, Corrections & Security (CTEC)",1,"CTE – Law & Public Service","9-12","",{t:"slps",p:["Law Enforcement","Legal Studies"]}],
  ["le1","Law Enforcement I (CTEC)",1,"CTE – Law & Public Service","10-12","",{t:"le1",pre:["slps"],p:"Law Enforcement"}],
  ["le2","Law Enforcement II (CTEC)",1,"CTE – Law & Public Service","11-12","",{pre:["le1"],p:"Law Enforcement",L3:1}],
  ["forensic","Forensic Science (CTEC)",1,"CTE – Law & Public Service","11-12","sci",{pre:["bio","chem"],p:"Law Enforcement",L3:1}],
  ["courts","Court Systems & Practices (CTEC)",1,"CTE – Law & Public Service","10-12","",{t:"court",pre:["slps"],p:"Legal Studies"}],
  ["mocktrial","Mock Trial (CTEC)",1,"CTE – Law & Public Service","11-12","",{pre:["court"],p:"Legal Studies",L3:1}],
  ["praclaw","Practicum in Law (CTEC)",2,"CTE – Law & Public Service","12","",{gc:1,pre:["court"],p:"Legal Studies",L3:1}],

  // ---------------- CTE: Engineering (PLTW) ----------------
  ["ied","PLTW Introduction to Engineering Design (CTEC)",1,"CTE – Engineering","9-12","tech",{t:"ied",p:["Engineering – Aerospace","Engineering – Digital Electronics","Engineering – Civil"]}],
  ["poe","PLTW Principles of Engineering (CTEC)",1,"CTE – Engineering","10-12","",{t:"poe",pre:["ied"],p:["Engineering – Aerospace","Engineering – Digital Electronics","Engineering – Civil"]}],
  ["aero","PLTW Aerospace Engineering (CTEC)",1,"CTE – Engineering","11-12","",{t:"spec",pre:["poe"],p:"Engineering – Aerospace",L3:1}],
  ["digelec","PLTW Digital Electronics (CTEC)",1,"CTE – Engineering","11-12","",{t:"spec",pre:["poe"],p:"Engineering – Digital Electronics",L3:1}],
  ["civil","PLTW Civil Engineering & Architecture (CTEC)",1,"CTE – Engineering","11-12","",{t:"spec",pre:["poe"],p:"Engineering – Civil",L3:1}],
  ["edd","PLTW Engineering Design & Development (CTEC)",1,"CTE – Engineering","12","",{pre:["spec"],p:["Engineering – Aerospace","Engineering – Digital Electronics","Engineering – Civil"],L3:1}],
  ["uav","Introduction to UAV Flight – Drones (CTEC)",1,"CTE – Engineering","9-12","",{gc:1,note:"NEW 27-28"}],

  // ---------------- Other electives ----------------
  ["avid","AVID",1,"Other Electives","9-12","speech",{rep:1,note:"Hunt, Memorial & Frisco HS; counts for Speech"}],
  ["dcspeech","DC Introduction to Speech (Collin SPCH 1311)",0.5,"Other Electives","11-12","speech",{lv:"DC"}],
  ["dclearn","DC Learning Framework (Collin EDUC 1300)",0.5,"Other Electives","11-12","",{lv:"DC"}],
  ["edge11","Collin EDGE – Junior year (dual credit program)",4,"Dual Credit Programs","11","",{gc:1,lv:"DC",t:["e3","ush","gov"],eoc:"US History",
    parts:[{o:"eng",c:1},{o:"ss",c:1},{o:"ss",c:0.5},{o:"elective",c:0.5},{o:"elective",c:0.5},{o:"speech",c:0.5}],
    note:"Composition I & II, US History I & II, US Government, Texas Government, Art Appreciation, Intro to Communication"}],
  ["edge12","Collin EDGE – Senior year (dual credit program)",3,"Dual Credit Programs","12","",{gc:1,lv:"DC",t:["e4","eco"],pre:["e3"],
    parts:[{o:"eng",c:1},{o:"ss",c:0.5},{o:"math",c:0.5},{o:"sci",c:1}],
    note:"World Literature I & II, Microeconomics, College Algebra, Biology for Science Majors I & II. 44 college hours over both years"}],
  ["untlit","UNT NOW! English Literature 1 & 2",1,"Dual Credit Programs","12","eng",{gc:1,t:"e4",lv:"DC",cls:2027,note:"Class of 2027 only (26-27 guide). Program ends after 2027"}],
  ["untstat","UNT NOW! Statistics",0.5,"Dual Credit Programs","12","math",{gc:1,lv:"DC",cls:2027,note:"Class of 2027 only"}],
  ["untmacro","UNT NOW! Macroeconomics",0.5,"Dual Credit Programs","12","ss",{gc:1,t:"eco",lv:"DC",cls:2027,note:"Class of 2027 only"}],
  ["untearth","UNT NOW! Earth Science + Lab",0.5,"Dual Credit Programs","12","sci",{gc:1,lv:"DC",cls:2027,note:"Class of 2027 only"}],
  ["untenv","UNT NOW! Environmental Science + Lab",0.5,"Dual Credit Programs","12","sci",{gc:1,lv:"DC",cls:2027,note:"Class of 2027 only"}],
  ["untcomm","UNT NOW! Intro to Communication",0.5,"Dual Credit Programs","12","speech",{gc:1,lv:"DC",cls:2027,note:"Class of 2027 only"}],
  ["ibtok","IB Theory of Knowledge (FHS)",1,"Other Electives","11-12","",{lv:"IB"}],
  ["pals","Peer Assistance & Leadership (PALs)",1,"Other Electives","11-12","",{}],
  ["latearr","Late Arrival / Early Release (no credit)",0,"Other Electives","11-12","",{rep:1,note:"Juniors & seniors on track to graduate"}],
];

function langRows(name, k, hasAP) {
  const L = name.replace(" (online)", "");
  const r = (n, title, g, ex) => [`${k}${n}`, title, 1, "World Languages", g, "wl", Object.assign({ lang: L, t: `${k}${n}` }, ex)];
  const rows = [
    r(1, `${L} I`, "9-12", { ms: 1 }),
    r(2, `${L} II`, "9-12", { pre: [`${k}1`], ms: 1 }),
    r(3, `${L} III Advanced`, "10-12", { pre: [`${k}2`], lv: "ADV" }),
    r(4, hasAP || k === "fre" ? `AP ${L} Language (Level 4)` : `${L} IV`, "11-12", { pre: [`${k}3`], lv: hasAP || k === "fre" ? "AP" : undefined }),
  ];
  if (hasAP) rows.push(r(5, `AP ${L} Literature`, "11-12", { pre: [`${k}4`], lv: "AP" }));
  if (k === "spa" || k === "fre") rows.push(r("ib", `IB ${L} (FHS)`, "11-12", { pre: [`${k}2`], lv: "IB" }));
  if (name.includes("online")) rows.forEach((x) => (x[6].note = "Offered online only"));
  if (k === "asl") rows.forEach((x) => (x[6].note = "May not meet some college entrance requirements"));
  return rows;
}

function levelRows(k, name, path, counts, ex = {}) {
  const roman = ["I", "II", "III", "IV"];
  return roman.map((rn, i) => [
    `${k}${i + 1}`, `${name} ${rn}`, 1, "Fine Arts", `${9 + i}-12`, counts,
    Object.assign({ t: `${k}${i + 1}`, p: path, pre: i ? [`${k}${i}`] : undefined, ms: i === 0 && k !== "drill" ? 1 : undefined }, ex),
  ]);
}

// Endorsement each CTE / elective pathway leads to (per the guide's Endorsement Pathways pages)
const PATHWAYS = {
  "Agribusiness":"BI","Animal Science":"BI","Veterinary Science":"BI","Floriculture":"BI","Horticulture":"BI","Ag Mechanics":"BI",
  "AV Production":"BI","Graphic Design":"BI","Animation":"BI","Esports":"BI","Fashion Design":"BI","Commercial Photography":"BI",
  "Accounting & Finance":"BI","Marketing & Sales":"BI","Business Management":"BI","Entrepreneurship":"BI",
  "Culinary Arts":"BI","Lodging & Resort Mgmt":"BI","Travel & Tourism":"BI","IT Support & Services":"BI",
  "Adv Journalism – Newspaper":"BI","Adv Journalism – Yearbook":"BI","Adv Journalism – Debate":"BI",
  "Early Learning":"PS","Teaching & Training":"PS","Health Science":"PS","Government & Public Admin":"PS",
  "Law Enforcement":"PS","Legal Studies":"PS","NJROTC":"PS",
  "Engineering – Aerospace":"STEM","Engineering – Digital Electronics":"STEM","Engineering – Civil":"STEM",
  "Cybersecurity":"STEM","Architectural Design":"BI","Programming & Software":"STEM",
  "Art":"AH","Dance":"AH","Band":"AH","Orchestra":"AH","Choir":"AH","Theatre":"AH",
};

// FISD Secondary Summer School original-credit courses, from schools.friscoisd.org/page/course-offerings
// (checked November 2026). id -> the lowest grade the student may be entering (the summer after 8th = 9).
// Not listed: credit recovery (only for retaking a failed course), English III/IV (early graduates only) and
// World Geography (transfer students only). Up to 2 courses (1 full credit) a summer; all count in GPA.
// Other courses can still be placed in summer; they show a reminder that they'd need another approved provider.
const SUMMER_MIN = { health:9, profcomm:9, lfw:9, bct:9, medterm:10, psych:11, socio:11, envsys:11, gov:12, eco:12 };
const SUMMER_PRE = { medterm:["bio"] }; // "Required Prerequisite: Biology" for summer Medical Terminology
const SUMMER_IDS = new Set(Object.keys(SUMMER_MIN));

// Everyday words students might search for, mapped to courses
const SEARCH_WORDS = {
  ied:"robotics cad design engineering", poe:"robotics engineering", digelec:"robotics electronics circuits", aero:"airplanes space rockets",
  civil:"architecture buildings bridges", edd:"robotics capstone", uav:"drones robotics flying pilot",
  cs1:"coding programming computer", cs1a:"coding programming computer", apcsa:"coding programming java", apcsp:"coding programming computer",
  cs3:"coding programming", mobile:"apps coding", cyber:"hacking security coding", compmaint:"computers hardware repair",
  medterm:"doctor nurse medical medicine", healthsci:"doctor nurse medical", hsclin:"doctor nurse clinical hospital", anat:"body doctor medical",
  pathophys:"disease medical", medmicro:"germs medical", emt:"ambulance paramedic", pharmtech:"pharmacy medicine",
  forensic:"crime csi detective", le1:"police", le2:"police", mocktrial:"lawyer court", praclaw:"lawyer", courts:"lawyer judge",
  vetsci:"animals vet veterinarian", smanimal:"animals pets horses", animalsci:"animals",
  introcul:"cooking food chef", cul1:"cooking chef", cul2:"cooking chef", foodsci:"cooking food",
  sbmf:"money business", bct:"business information management bim computer applications", acct1:"money accounting finance", money:"personal finance budgeting", securities:"stocks investing",
  entre:"start a business startup", incub:"startup business", sem:"sports marketing",
  digmedia:"photoshop design graphics", model3d:"3d animation games", anim1:"animation cartoons", esports1:"gaming video games",
  av1:"video film tv broadcasting", av2:"video film tv", gd1:"graphic design art", ycp1:"photography camera",
  athletics:"sports football basketball soccer volleyball baseball softball track tennis swim", lfw:"gym fitness", lro:"gym outdoors",
  debate1:"speech argue", profcomm:"public speaking presentation", journ:"writing news", creative:"writing stories",
  band1:"music instrument", orch1:"music violin strings", choir1:"singing music", theatre1:"acting drama plays",
};
