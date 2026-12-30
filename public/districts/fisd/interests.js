// Interest-based recommendations, built from the Endorsement Pathway pages of the
// 2027-2028 FISD High School Academic Guide. Each pathway is a suggested sequence by grade;
// a step with several ids means "pick one of these".
const INTERESTS = [
  {
    key: "cs", icon: "💻", label: "Computer Science", endorse: "STEM",
    blurb: "Coding, apps, cybersecurity and how computers and networks work.",
    paths: [
      { name: "Programming & Software", steps: [
        { g: 9, ids: ["cs1a", "cs1"] }, { g: 10, ids: ["apcsa"] }, { g: 11, ids: ["cs3"] }, { g: 12, ids: ["mobile"] } ] },
      { name: "Cybersecurity & Networking", steps: [
        { g: 9, ids: ["cs1a", "cs1"] }, { g: 10, ids: ["cyber", "compmaint"] }, { g: 11, ids: ["apcsa", "inet1"] }, { g: 12, ids: ["inet2"] } ] },
    ],
    extras: [
      { g: 9, id: "apcsp", why: "A good first AP course" },
      { g: 11, id: "apstat", why: "Data skills used in computing" },
      { g: 12, id: "apcalcab", why: "Expected by most CS college programs" },
    ],
  },
  {
    key: "eng", icon: "⚙️", label: "Engineering", endorse: "STEM",
    blurb: "Designing and building things: aerospace, electronics, civil engineering and architecture.",
    paths: [
      { name: "PLTW Engineering (CTE Center)", steps: [
        { g: 9, ids: ["ied"] }, { g: 10, ids: ["poe"] }, { g: 11, ids: ["aero", "digelec", "civil"] }, { g: 12, ids: ["edd"] } ] },
    ],
    extras: [
      { g: 10, id: "apphys1", why: "Physics is the base of engineering" },
      { g: 11, id: "appre", why: "Gets you ready for calculus" },
      { g: 12, id: "apcalcab", why: "Engineering colleges look for calculus" },
      { g: 9, id: "uav", why: "Drones! New for 27-28" },
      { g: 10, id: "model3d", why: "3D design; also counts for Fine Arts or Tech" },
    ],
  },
  {
    key: "stem", icon: "🔬", label: "Science & Math (STEM)", endorse: "STEM",
    blurb: "Biology, chemistry, physics and higher math. Strong prep for medicine, research or any STEM major.",
    paths: [
      { name: "Advanced Science track", steps: [
        { g: 9, ids: ["bioa"] }, { g: 10, ids: ["chema"] }, { g: 11, ids: ["apphys1", "apchem", "apbio"] }, { g: 12, ids: ["apchem", "apbio", "apphysc", "apenv"] } ] },
      { name: "Advanced Math track", steps: [
        { g: 9, ids: ["geoa"] }, { g: 10, ids: ["alg2a"] }, { g: 11, ids: ["appre"] }, { g: 12, ids: ["apcalcab", "apcalcbc"] } ] },
    ],
    extras: [
      { g: 11, id: "apstat", why: "Counts as a 5th math credit for STEM" },
      { g: 10, id: "apenv", why: "Extra science credit" },
      { g: 11, id: "anat", why: "Great if you're curious about medicine" },
    ],
  },
  {
    key: "bus", icon: "📈", label: "Business", endorse: "BI",
    blurb: "Money, marketing, starting a business, and how companies are run.",
    paths: [
      { name: "Accounting & Finance", steps: [
        { g: 9, ids: ["sbmf"] }, { g: 10, ids: ["acct1", "money"] }, { g: 11, ids: ["acct2"] }, { g: 12, ids: ["securities"] } ] },
      { name: "Entrepreneurship & Marketing", steps: [
        { g: 9, ids: ["sbmf"] }, { g: 10, ids: ["entre", "incub"] }, { g: 11, ids: ["pracmkt1", "accel"] }, { g: 12, ids: ["pracmkt2"] } ] },
      { name: "Business Management", steps: [
        { g: 9, ids: ["sbmf"] }, { g: 10, ids: ["buslaw"] }, { g: 11, ids: ["bct"] }, { g: 12, ids: ["bct2", "busmgmt"] } ] },
    ],
    extras: [
      { g: 9, id: "bct", why: "Meets the Technology requirement" },
      { g: 12, id: "apeco", why: "AP Macroeconomics meets the Economics requirement" },
      { g: 11, id: "apstat", why: "Data skills for business" },
      { g: 10, id: "profcomm", why: "Meets the Speech requirement" },
    ],
  },
  {
    key: "health", icon: "🩺", label: "Health & Medicine", endorse: "PS",
    blurb: "Nursing, medicine, pharmacy and other health careers.",
    paths: [
      { name: "Health Science", steps: [
        { g: 9, ids: ["medterm"] }, { g: 10, ids: ["healthsci"] }, { g: 11, ids: ["anat"] }, { g: 12, ids: ["hsclin", "pathophys", "medmicro", "prachs"] } ] },
    ],
    extras: [
      { g: 11, id: "apbio", why: "College-level biology" },
      { g: 11, id: "appsych", why: "Understand how people think" },
    ],
  },
  {
    key: "art", icon: "🎨", label: "Art, Design & Media", endorse: "BI",
    blurb: "Graphic design, animation, video production and photography.",
    paths: [
      { name: "Graphic Design", steps: [
        { g: 9, ids: ["digmedia", "model3d"] }, { g: 10, ids: ["gd1"] }, { g: 11, ids: ["gd2"] }, { g: 12, ids: ["pracgd"] } ] },
      { name: "Audio/Video Production", steps: [
        { g: 9, ids: ["av1"] }, { g: 10, ids: ["av2"] }, { g: 11, ids: ["pracnews1"] }, { g: 12, ids: ["pracnews2"] } ] },
    ],
    extras: [
      { g: 9, id: "art1", why: "Meets the Fine Arts requirement" },
      { g: 11, id: "apdraw", why: "Build a portfolio" },
    ],
  },
  {
    key: "law", icon: "⚖️", label: "Law & Government", endorse: "PS",
    blurb: "Lawyers, courts, law enforcement, politics and public service.",
    paths: [
      { name: "Legal Studies", steps: [
        { g: 9, ids: ["slps"] }, { g: 10, ids: ["courts"] }, { g: 11, ids: ["mocktrial"] }, { g: 12, ids: ["praclaw"] } ] },
      { name: "Government & Public Admin", steps: [
        { g: 10, ids: ["sgpa"] }, { g: 11, ids: ["polisci"] }, { g: 11, ids: ["diplomacy"] }, { g: 12, ids: ["pracgov"] } ] },
    ],
    extras: [
      { g: 9, id: "debate1", why: "Builds argument skills; meets Speech" },
      { g: 12, id: "apgov", why: "AP US Government" },
    ],
  },
];
