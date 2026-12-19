export type ThemeId =
  | 'obsidian'
  | 'slate'
  | 'forest'
  | 'burgundy'
  | 'teal'
  | 'plum'
  | 'parchment'
  | 'ivory';

export type ShelfFormation =
  | 'wave'
  | 'fan'
  | 'cascade'
  | 'archway'
  | 'diagonal'
  | 'front';

export type BookMotif =
  | 'rings'
  | 'grid'
  | 'bars'
  | 'cube'
  | 'star'
  | 'target'
  | 'tree'
  | 'wave';

export const PROFILE = {
  fullName: 'Hemraj Patil',
  upperName: 'HEMRAJ PATIL',
  branch: 'CSE (Data Science)',
  college: 'MIT Academy of Engineering (MIT AOE)',
  location: 'Alandi, Pune, Maharashtra',
  phoneDisplay: '+91 93253 34147',
  phoneRaw: '9325334147',
  phoneHref: 'tel:+919325334147',
  email: 'hemrajpatil0111@gmail.com',
  emailHref: 'mailto:hemrajpatil0111@gmail.com',
  githubUrl: 'https://github.com/hemraj-01-ai',
  githubLabel: 'github.com/hemraj-01-ai',
  linkedinUrl:
    'https://www.linkedin.com/in/hemraj-patil-36668542b?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  linkedinLabel: 'linkedin.com/in/hemraj-patil',
  portraitSrc: '/assets/aistudio/image_96569c69.png',
};

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  swatch: string;
  swatchBorder: string;
  isLight: boolean;
  sceneBg: string;
  auroraA: string;
  auroraB: string;
  particleColor: string;
  keyLight: string;
  hemiSky: string;
  hemiGround: string;
  shelfLine: string;
}

export interface ChapterBook {
  num: string;
  title: string;
  navLabel: string;
  subtitle: string;
  id: string;
  bg: string;
  accent: string;
  ink: string;
  spine: string;
  ribbon: string;
  motif: BookMotif;
  summary: string;
}

export interface ProjectItem {
  id: string;
  category: string;
  title: string;
  summary: string;
  tradeoff: string;
  stack: string[];
  problem: string;
  approach: string;
  outcome: string;
  links: { label: string; href: string }[];
}

export interface FeedbackEntry {
  id: string;
  mode: 'contact' | 'feedback';
  name: string;
  email: string;
  role: string;
  aspects: string[];
  message: string;
  createdAt: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    swatch: '#161518',
    swatchBorder: '#c9b38c',
    isLight: false,
    sceneBg: '#08080a',
    auroraA: '#2a2319',
    auroraB: '#12151e',
    particleColor: '#dfd0b3',
    keyLight: '#fff3e0',
    hemiSky: '#a8b8d4',
    hemiGround: '#241c14',
    shelfLine: '#c9b38c',
  },
  slate: {
    id: 'slate',
    label: 'Midnight Slate',
    swatch: '#122138',
    swatchBorder: '#d8c39e',
    isLight: false,
    sceneBg: '#0b1320',
    auroraA: '#1d3252',
    auroraB: '#132238',
    particleColor: '#c9dcf5',
    keyLight: '#fff6e8',
    hemiSky: '#8cb4e6',
    hemiGround: '#162030',
    shelfLine: '#d8c39e',
  },
  forest: {
    id: 'forest',
    label: 'Forest Study',
    swatch: '#153129',
    swatchBorder: '#dcc493',
    isLight: false,
    sceneBg: '#0b1a16',
    auroraA: '#1c3e33',
    auroraB: '#14261f',
    particleColor: '#e4d8b8',
    keyLight: '#fff5e2',
    hemiSky: '#8fbfb0',
    hemiGround: '#1b241d',
    shelfLine: '#dcc493',
  },
  burgundy: {
    id: 'burgundy',
    label: 'Royal Burgundy',
    swatch: '#421623',
    swatchBorder: '#e0b7a6',
    isLight: false,
    sceneBg: '#180b10',
    auroraA: '#3d1924',
    auroraB: '#26111c',
    particleColor: '#eed0c2',
    keyLight: '#fff1e6',
    hemiSky: '#d4a3b0',
    hemiGround: '#2a131a',
    shelfLine: '#e0b7a6',
  },
  teal: {
    id: 'teal',
    label: 'Deep Teal',
    swatch: '#0d363f',
    swatchBorder: '#dfd0b4',
    isLight: false,
    sceneBg: '#07191d',
    auroraA: '#123e47',
    auroraB: '#0c2930',
    particleColor: '#cce6e8',
    keyLight: '#fff6ea',
    hemiSky: '#88c5cc',
    hemiGround: '#10262a',
    shelfLine: '#dfd0b4',
  },
  plum: {
    id: 'plum',
    label: 'Plum Velvet',
    swatch: '#2d1c42',
    swatchBorder: '#d8c0e6',
    isLight: false,
    sceneBg: '#150e20',
    auroraA: '#32204a',
    auroraB: '#221536',
    particleColor: '#e4d3ee',
    keyLight: '#fff3f0',
    hemiSky: '#bfa6d9',
    hemiGround: '#1e142b',
    shelfLine: '#d8c0e6',
  },
  parchment: {
    id: 'parchment',
    label: 'Warm Parchment',
    swatch: '#e8e0d2',
    swatchBorder: '#7a5b36',
    isLight: true,
    sceneBg: '#f3efe7',
    auroraA: '#e4d8c3',
    auroraB: '#d9dfe6',
    particleColor: '#8a6b45',
    keyLight: '#fff8ec',
    hemiSky: '#f7f3eb',
    hemiGround: '#c8bcab',
    shelfLine: '#7a5b36',
  },
  ivory: {
    id: 'ivory',
    label: 'Ivory Mist',
    swatch: '#dbe4ef',
    swatchBorder: '#24477d',
    isLight: true,
    sceneBg: '#edf1f6',
    auroraA: '#d4dfee',
    auroraB: '#e3e8f0',
    particleColor: '#3a5d94',
    keyLight: '#fffaf4',
    hemiSky: '#f4f7fc',
    hemiGround: '#bdc8d9',
    shelfLine: '#24477d',
  },
};

export const THEME_LIST: ThemeConfig[] = [
  THEMES.obsidian,
  THEMES.slate,
  THEMES.forest,
  THEMES.burgundy,
  THEMES.teal,
  THEMES.plum,
  THEMES.parchment,
  THEMES.ivory,
];

export const FORMATIONS: { id: ShelfFormation; label: string }[] = [
  { id: 'wave', label: 'Wave' },
  { id: 'fan', label: 'Fan Arc' },
  { id: 'cascade', label: 'Cascade' },
  { id: 'archway', label: 'Archway' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'front', label: 'Front' },
];

export const CHAPTERS: ChapterBook[] = [
  {
    num: '01',
    title: 'INTRO',
    navLabel: '01 Intro',
    subtitle: 'HEMRAJ PATIL · MIT AOE',
    id: 'intro',
    bg: '#1c1814',
    accent: '#d4be98',
    ink: '#f7f3eb',
    spine: '#120f0c',
    ribbon: '#b8945e',
    motif: 'rings',
    summary: 'Hemraj Patil — B.Tech CSE (Data Science), MIT AOE Pune.',
  },
  {
    num: '02',
    title: 'SKILLS',
    navLabel: '02 Skills',
    subtitle: 'C++ · PYTHON · AI',
    id: 'skills',
    bg: '#132a22',
    accent: '#d9c59e',
    ink: '#f5f2ea',
    spine: '#0c1c16',
    ribbon: '#c49b5a',
    motif: 'grid',
    summary: 'Languages, ML pipelines, web engineering, and CS theory.',
  },
  {
    num: '03',
    title: 'INTERNSHIP',
    navLabel: '03 Internship',
    subtitle: 'EXPERIENCE & IMPACT',
    id: 'internship',
    bg: '#12243d',
    accent: '#e2ca9f',
    ink: '#f4f6fa',
    spine: '#0b1728',
    ribbon: '#c8a66e',
    motif: 'bars',
    summary: 'Industrial AI challenge outcomes and 2027 role readiness.',
  },
  {
    num: '04',
    title: 'PROJECTS',
    navLabel: '04 Projects',
    subtitle: 'CASE STUDIES',
    id: 'projects',
    bg: '#591c19',
    accent: '#f0dfc4',
    ink: '#fcf6ee',
    spine: '#3b110f',
    ribbon: '#d9b578',
    motif: 'cube',
    summary: 'Hardware logic, survival analytics, and AI sketch comparison.',
  },
  {
    num: '05',
    title: 'ACHIEVEMENTS',
    navLabel: '05 Achievements',
    subtitle: 'HONORS & MERIT',
    id: 'achievements',
    bg: '#5f451a',
    accent: '#fae9c3',
    ink: '#fffaf0',
    spine: '#3e2c0f',
    ribbon: '#8f2e28',
    motif: 'star',
    summary: 'Entrance topper recognition, scholarships, and competitions.',
  },
  {
    num: '06',
    title: 'TARGET',
    navLabel: '06 Target',
    subtitle: 'ROADMAP & VISION',
    id: 'target',
    bg: '#2d1c36',
    accent: '#e0c6b3',
    ink: '#f8f2fa',
    spine: '#1c1022',
    ribbon: '#c9a67a',
    motif: 'target',
    summary: '6-month, 2-year, and long-horizon engineering milestones.',
  },
  {
    num: '07',
    title: 'DSA JOURNEY',
    navLabel: '07 DSA Journey',
    subtitle: 'ALGORITHMS · O(N LOG N)',
    id: 'dsa',
    bg: '#10353f',
    accent: '#e3d0b2',
    ink: '#f2f9fa',
    spine: '#092229',
    ribbon: '#d4a66a',
    motif: 'tree',
    summary: 'Pattern mastery across trees, graphs, and dynamic programming.',
  },
  {
    num: '08',
    title: 'CONTACT',
    navLabel: '08 Contact',
    subtitle: 'HIRE & FEEDBACK',
    id: 'contact',
    bg: '#e8dfd0',
    accent: '#6f5232',
    ink: '#17130e',
    spine: '#c8baa3',
    ribbon: '#6e2824',
    motif: 'wave',
    summary: 'Direct channels, inquiry form, and live judge feedback wall.',
  },
];

export const SKILLS_GROUPS = [
  {
    category: 'Core Languages',
    title: 'C++ & Python',
    items: [
      'C++17 / 20 (STL & DSA)',
      'Python (ML & APIs)',
      'Java',
      'JavaScript / TypeScript',
      'SQL · HTML & CSS',
    ],
  },
  {
    category: 'AI & Data Science',
    title: 'Data Pipelines',
    items: [
      'NumPy & Pandas',
      'Scikit-Learn',
      'PyTorch',
      'Feature Engineering',
      'FastAPI',
    ],
  },
  {
    category: 'Web & Hardware',
    title: 'Product Delivery',
    items: [
      'Three.js & WebGL',
      'REST & SQLite',
      'Git & GitHub',
      'Digital Logic (DELD)',
      'IR & IoT Sensors',
    ],
  },
  {
    category: 'CS Foundations',
    title: 'Core Theory',
    items: [
      'Data Structures',
      'Algorithms',
      'Object-Oriented Design',
      'Linear Algebra',
      'DBMS',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'visitor-counter',
    category: 'Hardware · Digital Logic',
    title: 'Bidirectional Visitor Counter & Room Controller',
    summary:
      'Automated energy-saving room controller using dual-sensor directional gating to track occupancy and switch appliances automatically.',
    tradeoff:
      'Added debounced sequence-order logic so simultaneous doorway shadows do not trigger false counts.',
    stack: ['DELD', 'IR Sensors', 'Relay Control'],
    problem:
      'Classrooms and labs often leave lights and fans running when empty, wasting electricity while manual switches depend on occupant memory.',
    approach:
      'Paired two staggered IR sensors with directional state-machine gating (A→B increments, B→A decrements) driving a relay controller and live occupancy display.',
    outcome:
      'Reliable zero-drift bidirectional tracking under rapid entry/exit testing with automatic power shutoff when room count returns to zero.',
    links: [
      { label: 'GitHub', href: PROFILE.githubUrl },
      { label: 'LinkedIn', href: PROFILE.linkedinUrl },
    ],
  },
  {
    id: 'survival-analytics',
    category: 'Python · Data Science',
    title: 'End-to-End Survival Analytics Pipeline',
    summary:
      'Full exploratory data analysis, missing-value imputation, and engineered interaction features (Title, FamilySize, IsAlone) across 891 records.',
    tradeoff:
      'Replaced naive mean imputation on skewed age and fare distributions with subgroup medians to prevent data leakage.',
    stack: ['Python', 'Pandas', 'Feature Engineering'],
    problem:
      'Raw tabular datasets contain noisy missing values, skewed fare tails, and latent categorical groupings that degrade baseline classifiers.',
    approach:
      'Built a reproducible notebook pipeline extracting passenger titles, household size interactions, and cross-validated stratified splits with subgroup-aware imputation.',
    outcome:
      'Clean feature matrix ready for downstream tree and linear models with measurable reduction in validation variance compared to baseline imputation.',
    links: [
      { label: 'GitHub', href: PROFILE.githubUrl },
      { label: 'LinkedIn', href: PROFILE.linkedinUrl },
    ],
  },
  {
    id: 'doodle-upgrade',
    category: 'AI · Interactive Web',
    title: 'Doodle Upgrade — Sketch Comparison Engine',
    summary:
      'Interactive web application evaluating user-drawn sketches against AI-enhanced compositions with low-latency visual feedback.',
    tradeoff:
      'Normalized canvas stroke coordinates prior to evaluation so varying screen sizes score consistently.',
    stack: ['AI APIs', 'Canvas', 'FastAPI'],
    problem:
      'Users drawing freehand sketches on different screen aspect ratios produce inconsistent input framing, skewing comparison results.',
    approach:
      'Implemented viewport-independent stroke normalization before dispatching drawings to the FastAPI evaluation service and rendering side-by-side comparisons.',
    outcome:
      'Responsive sketch-to-feedback loop that delivers consistent evaluation metrics across desktop and mobile viewports.',
    links: [
      { label: 'GitHub', href: PROFILE.githubUrl },
      { label: 'LinkedIn', href: PROFILE.linkedinUrl },
    ],
  },
];

export const ACHIEVEMENTS = [
  {
    category: 'Academic Merit',
    title: 'State Entrance Topper Felicitation',
    detail:
      'Invited to the MHT-CET 2026 Toppers Meet-up & Felicitation Ceremony for top-percentile engineering entrance performance.',
  },
  {
    category: 'Scholarships',
    title: 'National Undergraduate Merit Tracks',
    detail:
      'Applicant and verified candidate across competitive merit-based undergraduate engineering scholarship programs.',
  },
  {
    category: 'Competitions',
    title: 'UI/UX & Automation Challenges',
    detail:
      'Built competition-grade single-page interactive web experiences and industrial AI automation concepts evaluated under judge rubrics.',
  },
  {
    category: 'Continuous Learning',
    title: 'Verified Technical Workshops',
    detail:
      'Completed hands-on AI workflows and developer tracks including Microsoft Ignite digital sessions and LLM engineering workshops.',
  },
];

export const ROADMAP = [
  {
    horizon: '0–6 Months · Active',
    title: 'Foundation & Depth',
    items: [
      'Reach 500+ curated C++ DSA problems across Graphs, Trees, and Dynamic Programming.',
      'Deploy 2 full-stack Python ML applications with FastAPI backends.',
      'Contribute merged pull requests to active open-source AI and Python repositories.',
    ],
  },
  {
    horizon: '1–2 Years · Next Horizon',
    title: 'Industry & Research',
    items: [
      'Secure a summer SWE or AI/ML internship at a high-bar product or quant firm.',
      'Co-author an applied Machine Learning or Robotics systems paper.',
      'Reach Knight (LeetCode) and Specialist+ (Codeforces) rating.',
    ],
  },
  {
    horizon: 'Long-Term · North Star',
    title: 'High-Leverage Systems',
    items: [
      'Engineer autonomous AI integrated with physical robotics or low-latency software.',
      'Build products combining algorithmic rigor with effortless human-first design.',
    ],
  },
];

export const DSA_TOPICS = [
  { label: 'Arrays, Hashing & Two Pointers', progress: 92 },
  { label: 'Stacks, Queues & Sliding Window', progress: 84 },
  { label: 'Trees, BST & Recursion', progress: 76 },
  { label: 'Graphs & Dynamic Programming', progress: 64 },
];

export const STANDOUT_ASPECTS = [
  '3D Book Covers',
  'Animations & Theme',
  'Technical Depth',
  'Clarity & Structure',
];

export const ROLE_OPTIONS = [
  'Recruiter / Hiring Manager',
  'Faculty / Competition Judge',
  'Fellow Student / Builder',
  'Founder / Collaborator',
];
