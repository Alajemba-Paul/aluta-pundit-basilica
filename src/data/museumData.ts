export type WingId =
  | 'home'
  | 'projects'
  | 'leadership'
  | 'media'
  | 'achievements'
  | 'guestbook'
  | 'contact';

export type BoardClusterId = Exclude<WingId, 'contact'>;

export interface ExhibitMedia {
  src: string;
  caption: string;
  alt: string;
}

export interface ExhibitLink {
  label: string;
  url: string;
}

export interface PinPosition {
  x: number;
  y: number;
  w: number;
}

export interface Exhibit {
  id: string;
  wing: Exclude<WingId, 'home' | 'guestbook' | 'contact'>;
  title: string;
  shortTitle?: string;
  role: string;
  period?: string;
  category?: string;
  summary: string;
  details: string[];
  links?: ExhibitLink[];
  image?: string;
  imageCaption?: string;
  wireframeSrc?: string;
  gallery?: ExhibitMedia[];
  pin: PinPosition;
  /** Optional extra records bundled into List View when a pin card groups sibling facts. */
  subRecords?: {
    title: string;
    role: string;
    period?: string;
    details: string[];
    links?: ExhibitLink[];
    image?: string;
    imageCaption?: string;
  }[];
}

export interface BoardThread {
  id: string;
  from: string;
  to: string;
  bidirectional?: boolean;
}

export interface TechCategory {
  title: string;
  items: string[];
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  kind: 'email' | 'github' | 'x' | 'linkedin' | 'instagram' | 'facebook' | 'substack';
}

export interface NavItem {
  id: WingId;
  label: string;
  dockLabel: string;
  /** Target rectangle on the 1600×1100 board for camera focus. */
  focusRect?: { x: number; y: number; w: number; h: number };
}

export interface GuestbookEntry {
  id: number | string;
  name: string;
  message: string;
  created_at: string;
}

export const BOARD_SIZE = {
  width: 1600,
  height: 1100,
};

export const HOME_PIN: PinPosition = {
  x: 610,
  y: 400,
  w: 380,
};

export const GUESTBOOK_PIN: PinPosition = {
  x: 780,
  y: 640,
  w: 290,
};

export const IDENTITY = {
  fullName: 'PAUL UZOCHUKWU ALAJEMBA',
  displayName: 'Paul Uzochukwu Alajemba',
  brand: 'Paul The Pundit',
  monogram: 'PA',
  statusLine:
    'Software engineer & Web3 builder. Led a 400+ builder club, a student union, and a sports broadcast.',
  proofChips: ['B.Tech Software Engineering, FUTO', 'Injective', 'Hot 99.5 FM'],
  location: 'Owerri, Imo State, Nigeria',
  email: 'paulthepundit@gmail.com',
  portrait: '/media/paul-portrait.webp',
  epigraphs: [
    "Own your actions because any legacy that isn't tied to a name is bound to die.",
    'Accepting failure as inevitable, not desirable, is what truly redefines success.',
  ],
};

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    dockLabel: 'Home',
    focusRect: { x: 560, y: 365, w: 480, h: 310 },
  },
  {
    id: 'projects',
    label: 'Projects',
    dockLabel: 'Projects',
    focusRect: { x: 120, y: 40, w: 1310, h: 830 },
  },
  {
    id: 'leadership',
    label: 'Leadership',
    dockLabel: 'Leadership',
    focusRect: { x: 790, y: 330, w: 670, h: 740 },
  },
  {
    id: 'media',
    label: 'Media & Writing',
    dockLabel: 'Media',
    focusRect: { x: 110, y: 810, w: 660, h: 270 },
  },
  {
    id: 'achievements',
    label: 'Achievements',
    dockLabel: 'Awards',
    focusRect: { x: 570, y: 170, w: 620, h: 210 },
  },
  {
    id: 'guestbook',
    label: 'Guestbook',
    dockLabel: 'Guestbook',
    focusRect: { x: 730, y: 600, w: 390, h: 300 },
  },
  {
    id: 'contact',
    label: 'Contact',
    dockLabel: 'Contact',
  },
];

export const EXHIBITS: Exhibit[] = [
  // ── PROJECTS (NORTH-LEFT & NORTH) ─────────────────────────────────────────
  {
    id: 'graben-labs',
    wing: 'projects',
    title: 'Graben Labs',
    role: 'Founder, Lead & Venture Architect',
    summary:
      "AI & Blockchain R&D Lab building Internet Capital Markets, public goods, and infrastructure for Africa's digital economy",
    details: [
      "AI & Blockchain R&D Lab building Internet Capital Markets, public goods, and infrastructure for Africa's digital economy",
    ],
    links: [
      { label: 'View on LinkedIn', url: 'https://www.linkedin.com/company/grabenlabs' },
    ],
    wireframeSrc: '/media/graben-labs-logo.jpg',
    image: '/media/graben-labs-logo.jpg',
    imageCaption: 'Graben Labs',
    pin: { x: 160, y: 120, w: 280 },
  },
  {
    id: 'moxie-markets',
    wing: 'projects',
    title: 'Moxie Markets',
    role: 'Founder & Lead Product Architect',
    summary:
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC. Built with Rust & Anchor.',
    details: [
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC. Built with Rust & Anchor.',
    ],
    links: [{ label: 'Visit Live App', url: 'https://moxie.markets' }],
    wireframeSrc: '/media/moxie-mark.svg',
    pin: { x: 490, y: 80, w: 280 },
  },
  {
    id: 'percorium',
    wing: 'projects',
    title: 'Percorium',
    role: 'Lead Developer',
    summary:
      'Tokenized equity app on Solana integrating Jupiter liquidity routing and asset baskets.',
    details: [
      'Tokenized equity app on Solana integrating Jupiter liquidity routing and asset baskets.',
    ],
    links: [{ label: 'Visit Live App', url: 'https://percorium.vercel.app' }],
    wireframeSrc: '/media/percorium-mark.svg',
    pin: { x: 820, y: 80, w: 260 },
  },
  {
    id: 'sabitax',
    wing: 'projects',
    title: 'Sabitax',
    role: 'Founder & Product Developer',
    summary:
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    details: [
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    ],
    links: [{ label: 'Visit Live App', url: 'https://sabitax.vercel.app' }],
    wireframeSrc: '/media/sabitax-mark.svg',
    pin: { x: 1130, y: 120, w: 260 },
  },
  {
    id: 'injective-contributor',
    wing: 'projects',
    title: 'Injective Ambassador & iBUILD',
    role: 'Regional Community Lead & Hackathon Winner',
    period: 'Oct 2023 – Jan 2025',
    summary: 'Winner, Injective iBUILD Launch Hackathon (MyQuantAI).',
    details: [
      'Regional Community Lead for Injective Nigeria (Oct 2023 – Jan 2025).',
      'Winner, Injective iBUILD Launch Hackathon (MyQuantAI).',
      'Hackathon result confirmed publicly on X with screenshot proof.',
    ],
    links: [
      {
        label: 'View on X',
        url: 'https://x.com/realpauldpundit/status/1986655416516800616',
      },
    ],
    image: '/media/ibuild-proof.webp',
    imageCaption: 'Injective iBUILD Launch Hackathon — MyQuantAI',
    pin: { x: 200, y: 390, w: 280 },
  },
  {
    id: 'academic-thesis',
    wing: 'projects',
    title: 'Academic Thesis (FUTO)',
    role: 'B.Tech Software Engineering Research',
    period: 'Unpublished / Manuscript under peer review',
    summary:
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy',
    details: [
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy',
      'Status: Unpublished / Manuscript under peer review',
    ],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'FUTO Class of 2026',
    pin: { x: 160, y: 660, w: 290 },
  },
  {
    id: 'collegexyz-research',
    wing: 'projects',
    title: 'CollegeXYZ Research',
    role: 'Global 2nd Runner-Up / 3rd Place',
    period: 'April 2026',
    summary: 'Global 2nd Runner-Up / 3rd Place (Aave vs. Morpho bounty).',
    details: [
      'Global 2nd Runner-Up / 3rd Place (Aave vs. Morpho bounty).',
      'Awarded in the April 2026 CollegeXYZ Research Competition.',
    ],
    links: [
      {
        label: 'View on X',
        url: 'https://x.com/college_xyz/status/2069852417618014294',
      },
    ],
    pin: { x: 500, y: 740, w: 270 },
  },

  // ── LEADERSHIP (EAST) ─────────────────────────────────────────────────────
  {
    id: 'sug-executive-26',
    wing: 'leadership',
    title: '26th FUTO SUG PRO',
    role: 'PRO & Director of Information',
    period: 'Jan – Oct 2025',
    summary:
      'Grew official SUG social media reach by 450% (to 8,000+ followers) within 10 months.',
    details: [
      'Grew official SUG social media reach by 450% (to 8,000+ followers) within 10 months by rebranding union communications and deploying a multi-channel strategy (website, WhatsApp channel, and digital suggestion box).',
      'Digitized student-government transparency by launching the Digital Governance Initiative (DGI), Online Townhall, Online Shop v2, and Digital Archives Series to serve the entire campus community.',
      'Drove peak campus engagement by co-organizing the SUG x MTN Campus Invasion Tour (Aug 2025) and coordinating university-wide publicity across student press outlets.',
    ],
    image: '/media/paul-executive.jpg',
    imageCaption: '26th FUTO SUG Executive Council — PRO & Director of Information',
    pin: { x: 1110, y: 360, w: 290 },
  },
  {
    id: 'sug-src-25',
    wing: 'leadership',
    title: '25th FUTO SRC Assembly',
    role: 'Elected Representative (Software Engineering)',
    period: 'Dec 2024',
    summary:
      'Authored and sponsored the Virtual Parliamentary Act and Hall Director of Health Creation Act.',
    details: [
      'Represented the Software Engineering constituency in the student legislature by authoring and sponsoring the FUTO SUG Virtual Parliamentary Act and the FUTO SUG Hall Director of Health Creation Act.',
      'Strengthened parliamentary reporting as Chairman, House Committee on Media & Publicity and Secretary, SICT Students Parliamentary Council, ensuring timely public access to legislative proceedings.',
      'Shaped union governance by serving across the Constitutional Review, Ethics & Privileges, and Traditional Affairs committees, earning the Most Impactful Representative of the People Award.',
    ],
    image: '/media/cert-src-2024.jpg',
    imageCaption: 'SRC 25th Assembly Certificate of Service (21 Dec 2024)',
    pin: { x: 1130, y: 580, w: 280 },
  },
  {
    id: 'futo-blockchain-club',
    wing: 'leadership',
    title: 'FUTO Blockchain Club',
    role: 'Lead & Co-Founder',
    period: 'Nov 2025 – Present',
    summary:
      'Scaled membership from zero to 400+ active students with recurring technical sessions.',
    details: [
      'Built the student Web3 hub from scratch, scaling membership to 400+ active students by organizing recurring technical onboarding sessions and developer study groups.',
      'Connected student builders to global networks using prior experience as Injective Nigeria Regional Community Lead and Injective Ambassador for hackathon readiness.',
      'Spoke at South East Blockchain & Games Week (Sept 2026) and mentored peers across Solana, DeFi research, and smart contract engineering.',
    ],
    pin: { x: 1090, y: 780, w: 290 },
  },
  {
    id: 'boys-brigade',
    wing: 'leadership',
    title: "Boys' Brigade (Community Service)",
    shortTitle: "Boys' Brigade",
    category: 'Community Service',
    role: 'Officer (Rank: Lieutenant), 2nd Owerri Central Company',
    period: '6–11 Sept 2022',
    summary:
      "Best Participant (SSO's Medal Recipient) at Imo State Council SITC 2022.",
    details: [
      "Earned Best Participant (SSO's Medal Recipient) at the Imo State Council State Integrated Leadership Training Course (SITC 2022, 6–11 Sept 2022) by ranking top among peer trainees in leadership, drill, and civic discipline.",
      'Mentored and drilled youth members across the 2nd Owerri Central Company as a commissioned Lieutenant, reinforcing structured teamwork, ethics, and community responsibility.',
      'Supported local church and community outreach initiatives through coordinated service programs and disciplined organizational leadership.',
    ],
    links: [
      { label: 'View on Facebook', url: 'https://www.facebook.com/share/p/1HLCSHEW3h/' },
    ],
    pin: { x: 830, y: 880, w: 260 },
  },
  {
    id: 'rotaract-futo',
    wing: 'leadership',
    title: 'Rotaract Club (Community Service)',
    shortTitle: 'Rotaract Club',
    category: 'Community Service',
    role: 'Active Member (District 9142 Nigeria)',
    summary:
      'FUTO Tree Planting Exercise and District 9142 community project execution.',
    details: [
      'Contributed to campus environmental sustainability by actively executing the FUTO Tree Planting Exercise alongside fellow Rotaractors.',
      'Supported community development and fellowship execution across District 9142 service projects, backed by official membership certification.',
      'Bridged student leadership networks with Rotaract outreach goals across campus.',
    ],
    image: '/media/cert-rotaract.jpg',
    imageCaption: 'Rotaract Club of FUTO Certificate of Membership',
    gallery: [
      {
        src: '/media/rotaract-tree-planting.jpg',
        caption: 'FUTO Tree Planting Exercise',
        alt: 'Paul Uzochukwu Alajemba planting a sapling at FUTO',
      },
      {
        src: '/media/rotaract-project-execution.jpg',
        caption: 'Rotaract Club of FUTO community project execution',
        alt: 'Rotaract Club of FUTO members holding Project Execution banner',
      },
    ],
    pin: { x: 1160, y: 940, w: 260 },
  },

  // ── MEDIA & WRITING (WEST) ────────────────────────────────────────────────
  {
    id: 'hot-fm-owerri',
    wing: 'media',
    title: 'Hot 99.5 FM Owerri',
    role: 'Sports media broadcaster & analyst as Paul The Pundit',
    summary: 'Sports media broadcaster & analyst as Paul The Pundit.',
    details: [
      'Sports media broadcaster & analyst as Paul The Pundit.',
      'On-air match analysis and football commentary out of Owerri.',
      'Also writes essays and commentary on Substack (@paulthepundit).',
    ],
    links: [
      { label: 'View on Facebook', url: 'https://www.facebook.com/share/1HD1Bd9GsK/' },
      { label: 'Read on Substack', url: 'https://substack.com/@paulthepundit' },
    ],
    pin: { x: 150, y: 860, w: 260 },
    subRecords: [
      {
        title: 'Substack',
        role: 'Writer (@paulthepundit)',
        details: ['Essays and commentary at substack.com/@paulthepundit.'],
        links: [{ label: 'Read on Substack', url: 'https://substack.com/@paulthepundit' }],
      },
    ],
  },
  {
    id: 'fssj-journalism',
    wing: 'media',
    title: 'FSSJ / NUJ & Punch News',
    role: 'Coordinator & Assistant Secretary General',
    period: '2022 – 2025',
    summary:
      'Founder of The Odyssey & AKUKO ALUTA; Co-Host of Rebuild FUTO Roads Journalism Week.',
    details: [
      'Coordinator & Assistant Secretary General, FUTO Society of Students Journalists (FSSJ / NUJ) (2022 – 2025).',
      'Founder of The Odyssey & AKUKO ALUTA.',
      'Co-Host of Rebuild FUTO Roads Journalism Week, covered in Punch News.',
    ],
    links: [
      {
        label: 'Read Punch News',
        url: 'https://punchng.com/futo-students-cry-out-over-dilapidated-access-roads-insecurity/?amp',
      },
    ],
    image: '/media/cert-fssj-2026.jpg',
    imageCaption: 'FSSJ / NUJ Award of Service (13 Dec 2026)',
    pin: { x: 460, y: 910, w: 270 },
  },

  // ── ACHIEVEMENTS (TOP-CENTER / EAST) ──────────────────────────────────────
  {
    id: 'informatics-olympiad',
    wing: 'achievements',
    title: 'Nigerian Olympiad (Gold)',
    role: 'Imo State Gold Medallist',
    period: '2019/2020',
    summary: 'Ranked #1 in Imo State at the national algorithmic programming qualifiers.',
    details: [
      'Ranked #1 in Imo State at the 2019/2020 Nigerian Olympiad in Informatics.',
      'Solved timed algorithmic problems in C++ during the national qualifiers.',
      'Official first-round result record archived publicly on Scribd.',
    ],
    links: [
      {
        label: 'View Official Result',
        url: 'https://www.scribd.com/document/587971279/2019-2020-First-Round-Olympiad-Result',
      },
    ],
    pin: { x: 610, y: 210, w: 260 },
  },
  {
    id: 'spelling-bee',
    wing: 'achievements',
    title: 'Nigeria Spelling Bee & Sports',
    role: 'Abia State Qualifier · 6x SUG Olympian',
    period: '2017/18 – 2026',
    summary:
      'Abia State Qualifier (17/18), 6x SUG Olympian, and B.Tech Software Engineering (FUTO, 2026).',
    details: [
      '2017/18 Nigeria Spelling Bee — Abia State Qualifier.',
      "6x SUG Olympian, 7x Anglican Chapel Games Medallist, 3x Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean's Cup & HOD's Cup Runner-Up), Table Tennis, Sprinting.",
      'B.Tech Software Engineering, FUTO (Kaizen Class of 2026, Second Class Honours, Upper Division). High School: Sports Prefect, Alvana (2020/2021).',
    ],
    links: [
      { label: 'Verify Result', url: 'https://www.nigeriaspellingbee.com/abia-18/' },
    ],
    image: '/media/cert-spelling-bee.jpg',
    imageCaption: 'Nigeria Spelling Bee 17/18 Season Certificate',
    gallery: [
      {
        src: '/media/spelling-bee-stage.jpg',
        caption: 'Nigeria Spelling Bee stage',
        alt: 'Paul on stage at the Nigeria Spelling Bee',
      },
      {
        src: '/media/paul-graduate-medals.jpg',
        caption: 'Academic & athletic medals — Class of 2026',
        alt: 'Paul Uzochukwu Alajemba wearing graduation gown and medals',
      },
    ],
    pin: { x: 900, y: 220, w: 250 },
    subRecords: [
      {
        title: 'FUTO Athletics & Mind Sports',
        role: 'Competitor',
        details: [
          "6x SUG Olympian, 7x Anglican Chapel Games Medallist, 3x Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean's Cup & HOD's Cup Runner-Up), Table Tennis, Sprinting.",
        ],
        image: '/media/paul-graduate-medals.jpg',
        imageCaption: 'Academic & athletic medals — Class of 2026',
      },
      {
        title: 'Education',
        role: 'B.Tech Software Engineering, FUTO',
        period: '2020–2026',
        details: [
          'B.Tech Software Engineering, FUTO (Kaizen Class of 2026, Second Class Honours, Upper Division). High School: Sports Prefect, Alvana (2020/2021).',
        ],
      },
    ],
  },
];

/**
 * Exact causal thread topology connecting top-center pin coordinates (x + w/2, y):
 * 1. Nigerian Olympiad (Gold) -> Home -> Graben Labs
 * 2. Injective Ambassador & iBUILD -> Moxie Markets -> Academic Thesis (FUTO)
 * 3. Injective Ambassador & iBUILD -> FUTO Blockchain Club
 * 4. 25th FUTO SRC Assembly -> 26th FUTO SUG PRO -> Hot 99.5 FM Owerri
 * 5. Boys' Brigade <-> Rotaract Club
 */
export const BOARD_THREADS: BoardThread[] = [
  { id: 't-olympiad-home', from: 'informatics-olympiad', to: 'home' },
  { id: 't-home-graben', from: 'home', to: 'graben-labs' },
  { id: 't-injective-moxie', from: 'injective-contributor', to: 'moxie-markets' },
  { id: 't-moxie-thesis', from: 'moxie-markets', to: 'academic-thesis' },
  { id: 't-injective-club', from: 'injective-contributor', to: 'futo-blockchain-club' },
  { id: 't-src-sug', from: 'sug-src-25', to: 'sug-executive-26' },
  { id: 't-sug-hotfm', from: 'sug-executive-26', to: 'hot-fm-owerri' },
  { id: 't-bb-rotaract', from: 'boys-brigade', to: 'rotaract-futo', bidirectional: true },
];

export const TECH_STACK: TechCategory[] = [
  {
    title: 'Languages & Frameworks',
    items: [
      'Rust',
      'Anchor',
      'TypeScript',
      'React',
      'Next.js',
      'Node.js',
      'Python',
      'C++',
      'Java Spring Boot',
      'Cairo',
    ],
  },
  {
    title: 'Tools & Infrastructure',
    items: [
      'VS Code',
      'Git/Git CLI',
      'Windows',
      'Vercel',
      'Render',
      'Neon Postgres',
      'Supabase',
      'Antigravity',
      'Google AI Studio',
    ],
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'email',
    label: 'Email',
    handle: 'paulthepundit@gmail.com',
    url: 'mailto:paulthepundit@gmail.com',
    kind: 'email',
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'Alajemba-Paul',
    url: 'https://github.com/Alajemba-Paul',
    kind: 'github',
  },
  {
    id: 'x',
    label: 'X',
    handle: '@realpauldpundit / @alajembaPRMR',
    url: 'https://x.com/realpauldpundit',
    kind: 'x',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'paulalajemba',
    url: 'https://www.linkedin.com/in/paulalajemba',
    kind: 'linkedin',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@paulthepundit',
    url: 'https://instagram.com/paulthepundit',
    kind: 'instagram',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Paul The Pundit',
    url: 'https://www.facebook.com/share/1HD1Bd9GsK/',
    kind: 'facebook',
  },
  {
    id: 'substack',
    label: 'Substack',
    handle: '@paulthepundit',
    url: 'https://substack.com/@paulthepundit',
    kind: 'substack',
  },
];

export const FALLBACK_GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    id: 'seed-1',
    name: 'Paul The Pundit',
    message: 'Welcome. Leave your name and a short note.',
    created_at: '2026-12-22T00:00:00Z',
  },
];
