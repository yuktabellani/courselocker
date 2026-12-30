// GCISD interests: each pathway is a GCISD CTE program of study in the guide's order (2026-27 Course Selection
// Guide pp.108-161), built by docs/districts/gcisd/build.py. Don't edit by hand.
const INTERESTS = [
 {
  "key": "cs",
  "icon": "💻",
  "label": "Computer Science",
  "endorse": "STEM",
  "blurb": "Coding, apps, cybersecurity and how computers and networks work.",
  "paths": [
   {
    "name": "Programming & Software Development",
    "steps": [
     {
      "g": 9,
      "ids": [
       "apcsp"
      ]
     },
     {
      "g": 10,
      "ids": [
       "apcsa"
      ]
     },
     {
      "g": 11,
      "ids": [
       "cs3"
      ]
     },
     {
      "g": 12,
      "ids": [
       "pracinfotech"
      ]
     }
    ]
   },
   {
    "name": "Cybersecurity",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prininfotech"
      ]
     },
     {
      "g": 10,
      "ids": [
       "apcsp"
      ]
     },
     {
      "g": 11,
      "ids": [
       "apfouncybe"
      ]
     },
     {
      "g": 12,
      "ids": [
       "cybecaps"
      ]
     }
    ]
   },
   {
    "name": "Networking Systems",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prininfotech"
      ]
     },
     {
      "g": 10,
      "ids": [
       "apcsp"
      ]
     },
     {
      "g": 11,
      "ids": [
       "compmain"
      ]
     },
     {
      "g": 12,
      "ids": [
       "comptechprac"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "apcsa",
    "g": 10,
    "why": "Java programming; can count as Math or World Language"
   },
   {
    "id": "calcab",
    "g": 11,
    "why": "Most CS majors need calculus"
   }
  ]
 },
 {
  "key": "eng",
  "icon": "⚙️",
  "label": "Engineering",
  "endorse": "STEM",
  "blurb": "Designing, building and testing things, from robots to drones.",
  "paths": [
   {
    "name": "Engineering",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinapplengipltw"
      ]
     },
     {
      "g": 10,
      "ids": [
       "engidesipres1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "engidesipres2"
      ]
     },
     {
      "g": 12,
      "ids": [
       "aeroengipltw"
      ]
     }
    ]
   },
   {
    "name": "Robotics",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinapplengipltw"
      ]
     },
     {
      "g": 10,
      "ids": [
       "robo1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "robo2"
      ]
     },
     {
      "g": 12,
      "ids": [
       "scieresedesiunma"
      ]
     }
    ]
   },
   {
    "name": "Drone – Unmanned Vehicles",
    "steps": [
     {
      "g": 9,
      "ids": [
       "intrtounmaaerive"
      ]
     },
     {
      "g": 10,
      "ids": [
       "robo1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "robo2"
      ]
     },
     {
      "g": 12,
      "ids": [
       "scieresedesiunma"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "apphys1",
    "g": 10,
    "why": "Physics is the base of engineering"
   },
   {
    "id": "calcab",
    "g": 11,
    "why": "Engineering majors need calculus"
   }
  ]
 },
 {
  "key": "stem",
  "icon": "🔬",
  "label": "Science & Math (STEM)",
  "endorse": "STEM",
  "blurb": "Lab science, math and research.",
  "paths": [],
  "extras": [
   {
    "id": "apbio",
    "g": 11,
    "why": "College-level biology"
   },
   {
    "id": "apchem",
    "g": 11,
    "why": "College-level chemistry"
   },
   {
    "id": "apphys1",
    "g": 10,
    "why": "College-level physics"
   },
   {
    "id": "calcab",
    "g": 11,
    "why": "College-level math"
   },
   {
    "id": "apstat",
    "g": 11,
    "why": "Data and statistics, useful in every science"
   }
  ]
 },
 {
  "key": "biz",
  "icon": "📈",
  "label": "Business",
  "endorse": "BI",
  "blurb": "Running a business, marketing, money and finance.",
  "paths": [
   {
    "name": "Business Management",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinbusimarkfina"
      ]
     },
     {
      "g": 10,
      "ids": [
       "founbusiformbusi"
      ]
     },
     {
      "g": 11,
      "ids": [
       "globbusi"
      ]
     },
     {
      "g": 12,
      "ids": [
       "virtbusi"
      ]
     }
    ]
   },
   {
    "name": "Marketing & Sales",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinbusimarkfina"
      ]
     },
     {
      "g": 10,
      "ids": [
       "mark"
      ]
     },
     {
      "g": 11,
      "ids": [
       "socimedimark"
      ]
     },
     {
      "g": 12,
      "ids": [
       "sporentemark"
      ]
     }
    ]
   },
   {
    "name": "Accounting & Financial Services",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinbusimarkfina"
      ]
     },
     {
      "g": 10,
      "ids": [
       "founbusiformbusi"
      ]
     },
     {
      "g": 11,
      "ids": [
       "acco1"
      ]
     },
     {
      "g": 12,
      "ids": [
       "acco2"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "finmath",
    "g": 10,
    "why": "Money math, counts as a Math credit"
   },
   {
    "id": "apmicro",
    "g": 12,
    "why": "College-level economics, counts as Economics"
   }
  ]
 },
 {
  "key": "health",
  "icon": "🩺",
  "label": "Health & Medicine",
  "endorse": "PS",
  "blurb": "Medicine, nursing, sports medicine and health careers.",
  "paths": [
   {
    "name": "Diagnostic & Therapeutic Services",
    "steps": [
     {
      "g": 9,
      "ids": [
       "mediterm"
      ]
     },
     {
      "g": 10,
      "ids": [
       "healscietheo"
      ]
     },
     {
      "g": 11,
      "ids": [
       "anat"
      ]
     },
     {
      "g": 12,
      "ids": [
       "medmicro"
      ]
     }
    ]
   },
   {
    "name": "Exercise Science & Wellness",
    "steps": [
     {
      "g": 9,
      "ids": [
       "spormediheal"
      ]
     },
     {
      "g": 10,
      "ids": [
       "athltrai1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "athltrai2"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "anat",
    "g": 11,
    "why": "How the body works, a science credit"
   },
   {
    "id": "apbio",
    "g": 11,
    "why": "College-level biology for pre-med"
   }
  ]
 },
 {
  "key": "art",
  "icon": "🎨",
  "label": "Art, Design & Media",
  "endorse": "AH",
  "blurb": "Art, graphic design, film, photography and game design.",
  "paths": [
   {
    "name": "Graphic Design & Illustration",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinartsaudivide"
      ]
     },
     {
      "g": 10,
      "ids": [
       "grapdesiillu1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "grapdesiillu2lab"
      ]
     },
     {
      "g": 12,
      "ids": [
       "pracgrapdesiillu"
      ]
     }
    ]
   },
   {
    "name": "Audio Video Production",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinartsaudivide"
      ]
     },
     {
      "g": 10,
      "ids": [
       "audivideprod1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "audivideprod2lab"
      ]
     },
     {
      "g": 12,
      "ids": [
       "pracaudivideprod"
      ]
     }
    ]
   },
   {
    "name": "Video Game Design",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinartsaudivide"
      ]
     },
     {
      "g": 10,
      "ids": [
       "videgamedesi"
      ]
     },
     {
      "g": 11,
      "ids": [
       "advavidegameprog"
      ]
     },
     {
      "g": 12,
      "ids": [
       "webgamedeve"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "art1",
    "g": 9,
    "why": "Counts as Fine Arts"
   },
   {
    "id": "apdraw",
    "g": 11,
    "why": "Builds a portfolio for art school"
   }
  ]
 },
 {
  "key": "law",
  "icon": "⚖️",
  "label": "Law & Government",
  "endorse": "PS",
  "blurb": "Law, public safety, government and debate.",
  "paths": [
   {
    "name": "Law Enforcement Services",
    "steps": [
     {
      "g": 9,
      "ids": [
       "prinlawpublsafec"
      ]
     },
     {
      "g": 10,
      "ids": [
       "lawenfo1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "forensic"
      ]
     },
     {
      "g": 12,
      "ids": [
       "praclawpublsafec"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "apgov",
    "g": 12,
    "why": "College-level government"
   },
   {
    "id": "debate1",
    "g": 9,
    "why": "Speaking and argument"
   }
  ]
 }
];
