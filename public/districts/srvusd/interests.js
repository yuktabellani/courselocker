// SRVUSD interests: pathways built by docs/districts/srvusd/build.py from the 2026-27 catalog's CTE pathways and
// course prerequisites (some are at one high school only). Don't edit by hand.
const INTERESTS = [
 {
  "key": "cs",
  "icon": "💻",
  "label": "Computer Science",
  "endorse": "STEM",
  "blurb": "Coding, apps and how computers work.",
  "paths": [
   {
    "name": "Computer Science",
    "steps": [
     {
      "g": 9,
      "ids": [
       "apcompscieprin",
       "compsciecppvsn"
      ]
     },
     {
      "g": 10,
      "ids": [
       "apcompsciea"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "apcalcab",
    "g": 11,
    "why": "Most CS majors need calculus"
   },
   {
    "id": "apstat",
    "g": 11,
    "why": "Data and statistics"
   }
  ]
 },
 {
  "key": "eng",
  "icon": "⚙️",
  "label": "Engineering",
  "endorse": "STEM",
  "blurb": "Designing, building and testing things.",
  "paths": [
   {
    "name": "Engineering & Design (Monte Vista)",
    "steps": [
     {
      "g": 10,
      "ids": [
       "intrengi"
      ]
     },
     {
      "g": 11,
      "ids": [
       "archdesi"
      ]
     },
     {
      "g": 12,
      "ids": [
       "archdesi2"
      ]
     }
    ]
   },
   {
    "name": "Robotics (San Ramon Valley)",
    "steps": [
     {
      "g": 9,
      "ids": [
       "builbasirobo"
      ]
     },
     {
      "g": 11,
      "ids": [
       "roboengitech"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "physhono",
    "g": 11,
    "why": "Physics is the base of engineering"
   },
   {
    "id": "apphyscmech",
    "g": 12,
    "why": "Calculus-based physics"
   }
  ]
 },
 {
  "key": "health",
  "icon": "🩺",
  "label": "Health & Medicine",
  "endorse": "PS",
  "blurb": "Doctors, nurses, therapists and the science of the body.",
  "paths": [
   {
    "name": "Biomedical Science (PLTW, Cal High)",
    "steps": [
     {
      "g": 10,
      "ids": [
       "prinbiomscieho"
      ]
     },
     {
      "g": 11,
      "ids": [
       "humabodysystho"
      ]
     },
     {
      "g": 12,
      "ids": [
       "mediintehonopl"
      ]
     }
    ]
   },
   {
    "name": "Sports Medicine",
    "steps": [
     {
      "g": 11,
      "ids": [
       "spormedi"
      ]
     },
     {
      "g": 12,
      "ids": [
       "spormediadva"
      ]
     }
    ]
   },
   {
    "name": "Biotechnology (Dougherty Valley)",
    "steps": [
     {
      "g": 11,
      "ids": [
       "bioscielabrese"
      ]
     },
     {
      "g": 12,
      "ids": [
       "biotaccerese"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "anatphys",
    "g": 11,
    "why": "Anatomy for health careers"
   },
   {
    "id": "apbiol",
    "g": 11,
    "why": "College-level biology"
   }
  ]
 },
 {
  "key": "bus",
  "icon": "💼",
  "label": "Business",
  "endorse": "BI",
  "blurb": "Starting and running a business, money and marketing.",
  "paths": [
   {
    "name": "Business & Entrepreneurship",
    "steps": [
     {
      "g": 10,
      "ids": [
       "intrbusientr"
      ]
     },
     {
      "g": 11,
      "ids": [
       "empoentr"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "apmacr",
    "g": 12,
    "why": "Economics for business"
   },
   {
    "id": "apstat",
    "g": 11,
    "why": "Statistics for business"
   }
  ]
 },
 {
  "key": "cul",
  "icon": "🍳",
  "label": "Culinary Arts",
  "endorse": "BI",
  "blurb": "Cooking, baking and running a kitchen.",
  "paths": [
   {
    "name": "Culinary Arts",
    "steps": [
     {
      "g": 9,
      "ids": [
       "culiarts1"
      ]
     },
     {
      "g": 11,
      "ids": [
       "intecuis"
      ]
     }
    ]
   }
  ],
  "extras": []
 },
 {
  "key": "edu",
  "icon": "🍎",
  "label": "Teaching & Child Development",
  "endorse": "PS",
  "blurb": "Working with children and helping people learn.",
  "paths": [
   {
    "name": "Careers in Teaching",
    "steps": [
     {
      "g": 11,
      "ids": [
       "careteac"
      ]
     },
     {
      "g": 12,
      "ids": [
       "careteac2"
      ]
     }
    ]
   },
   {
    "name": "Child Development (Monte Vista)",
    "steps": [
     {
      "g": 11,
      "ids": [
       "devepsycchil"
      ]
     },
     {
      "g": 12,
      "ids": [
       "devepsycchilii"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "appsyc",
    "g": 11,
    "why": "How people think and learn"
   }
  ]
 },
 {
  "key": "art",
  "icon": "🎨",
  "label": "Art & Media",
  "endorse": "AH",
  "blurb": "Drawing, design, photography and video.",
  "paths": [
   {
    "name": "Studio Art",
    "steps": [
     {
      "g": 9,
      "ids": [
       "art1"
      ]
     },
     {
      "g": 10,
      "ids": [
       "art2"
      ]
     },
     {
      "g": 11,
      "ids": [
       "art3"
      ]
     },
     {
      "g": 12,
      "ids": [
       "apdraw"
      ]
     }
    ]
   },
   {
    "name": "Video Production",
    "steps": [
     {
      "g": 9,
      "ids": [
       "artvideprod1"
      ]
     },
     {
      "g": 10,
      "ids": [
       "artvideprod2"
      ]
     }
    ]
   },
   {
    "name": "Graphic Design",
    "steps": [
     {
      "g": 9,
      "ids": [
       "compgraparts"
      ]
     },
     {
      "g": 10,
      "ids": [
       "compgraparts2"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "aparthist",
    "g": 11,
    "why": "AP Art History"
   }
  ]
 },
 {
  "key": "perf",
  "icon": "🎭",
  "label": "Theatre & Music",
  "endorse": "AH",
  "blurb": "Acting, stagecraft, band, orchestra and choir.",
  "paths": [
   {
    "name": "Theatre",
    "steps": [
     {
      "g": 9,
      "ids": [
       "theaarts1"
      ]
     },
     {
      "g": 10,
      "ids": [
       "theaarts2"
      ]
     },
     {
      "g": 11,
      "ids": [
       "theaarts3"
      ]
     },
     {
      "g": 12,
      "ids": [
       "honoadvathea"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "apmusitheo",
    "g": 11,
    "why": "AP Music Theory"
   }
  ]
 },
 {
  "key": "auto",
  "icon": "🚗",
  "label": "Automotive",
  "endorse": "BI",
  "blurb": "How cars work and how to fix them.",
  "paths": [
   {
    "name": "Automotive (San Ramon Valley)",
    "steps": [
     {
      "g": 9,
      "ids": [
       "auto1"
      ]
     },
     {
      "g": 10,
      "ids": [
       "autotech"
      ]
     }
    ]
   }
  ],
  "extras": []
 },
 {
  "key": "law",
  "icon": "⚖️",
  "label": "Law & Government",
  "endorse": "PS",
  "blurb": "Courts, debate, politics and public service.",
  "paths": [
   {
    "name": "Law & Government",
    "steps": [
     {
      "g": 10,
      "ids": [
       "intrlaw"
      ]
     },
     {
      "g": 12,
      "ids": [
       "apusgovepoli"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "speedeba",
    "g": 9,
    "why": "Public speaking and debate"
   },
   {
    "id": "appsyc",
    "g": 11,
    "why": "Psychology"
   }
  ]
 },
 {
  "key": "research",
  "icon": "🔬",
  "label": "Research & Writing",
  "endorse": "MD",
  "blurb": "Asking questions, research projects and writing.",
  "paths": [
   {
    "name": "AP Capstone",
    "steps": [
     {
      "g": 11,
      "ids": [
       "apsemi"
      ]
     },
     {
      "g": 12,
      "ids": [
       "aprese"
      ]
     }
    ]
   }
  ],
  "extras": [
   {
    "id": "apengllangcomp",
    "g": 11,
    "why": "College-level writing"
   }
  ]
 }
];
