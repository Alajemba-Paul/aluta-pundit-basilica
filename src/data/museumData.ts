export type WingId =
  | 'home'
  | 'projects'
  | 'leadership'
  | 'media'
  | 'achievements'
  | 'guestbook'
  | 'contact';

export type ExhibitCategory = Exclude<WingId, 'home' | 'guestbook' | 'contact'>;

export type PaperKind = 'clipping' | 'memo' | 'manila' | 'polaroid';
export type PinColor = 'crimson' | 'brass';

export interface ExhibitMedia {
  src: string;
  caption: string;
  alt: string;
}

export interface ExhibitLink {
  label: string;
  url: string;
}

export interface PinSpec {
  x: number;
  y: number;
  w: number;
  tilt: number;
  paperKind: PaperKind;
  pinColor: PinColor;
}

export interface Exhibit {
  id: string;
  wing: ExhibitCategory;
  stamp: string;
  logCode: string;
  title: string;
  role: string;
  period?: string;
  category?: string;
  details: string[];
  links?: ExhibitLink[];
  image?: string;
  imageCaption?: string;
  wireframeSrc?: string;
  gallery?: ExhibitMedia[];
  pin: PinSpec;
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

export interface GuestbookEntry {
  id: number | string;
  name: string;
  message: string;
  created_at: string;
}

export interface PuzzleScore {
  id: number | string;
  name: string;
  solve_ms: number;
  created_at: string;
}

export const BOARD_SIZE = {
  width: 1600,
  height: 1100,
};

export const HOME_PIN: PinSpec = {
  x: 610,
  y: 390,
  w: 350,
  tilt: -0.6,
  paperKind: 'manila',
  pinColor: 'crimson',
};

export const GUESTBOOK_PIN = {
  x: 790,
  y: 630,
  w: 285,
  tilt: 0.9,
};

export const IDENTITY = {
  fullName: 'PAUL UZOCHUKWU ALAJEMBA',
  displayName: 'Paul Uzochukwu Alajemba',
  brand: 'Paul The Pundit',
  monogram: 'PA',
  subtitle:
    "Software engineer & Web3 builder. Led a 400+ campus blockchain club, a 30,000+ student union, and Owerri's biggest sports radio show.",
  proofChips: ['B.Tech Software Engineering, FUTO', 'Injective', 'Hot 99.5 FM'],
  location: 'Owerri, Imo State, Nigeria',
  email: 'paulthepundit@gmail.com',
  portrait: '/media/paul-portrait.webp',
  epigraphs: [
    "Own your actions because any legacy that isn't tied to a name is bound to die.",
    'Accepting failure as inevitable, not desirable, is what truly redefines success.',
  ],
};

export const BIO_PARAGRAPHS: string[] = [
  'Paul Uzochukwu Alajemba (Paul The Pundit) is a software engineer, Web3 builder, and researcher based in Owerri, Imo State, Nigeria.',
  "His path into software started back in JSS3 with a genuine desire to help bridge Africa's digital divide. In his freshman year at university, trying to earn a living for himself led him straight into Web3—where he has stayed ever since, building prediction market perps on Solana, leading research, and running the FUTO Blockchain Club.",
  'Across engineering, campus governance, and sports media, the same thread runs through everything he does: researching real problems, ideating practical solutions at scale, and actually enjoying the process. Today, he is focused on gaining the industry experience needed to take Graben Labs to its next phase.',
  'Off the keyboard, you will usually find him talking football, playing chess, or trying to stay unbeaten in Scrabble.',
];

export const EXHIBITS: Exhibit[] = [
  // ── PROJECTS ──────────────────────────────────────────────────────────────
  {
    id: 'graben-labs',
    wing: 'projects',
    stamp: 'EXHIBIT 01 // R&D LAB',
    logCode: 'GRABEN_LABS',
    title: 'Graben Labs',
    role: 'Founder, Lead & Venture Architect',
    details: [
      "AI & Blockchain R&D Lab building Internet Capital Markets, public goods, and infrastructure for Africa's digital economy",
    ],
    links: [
      { label: 'View on LinkedIn', url: 'https://www.linkedin.com/company/grabenlabs' },
    ],
    wireframeSrc: '/media/graben-labs-logo.jpg',
    image: '/media/graben-labs-logo.jpg',
    imageCaption: 'Graben Labs',
    pin: { x: 180, y: 120, w: 250, tilt: -2.4, paperKind: 'clipping', pinColor: 'brass' },
  },
  {
    id: 'moxie-markets',
    wing: 'projects',
    stamp: 'EXHIBIT 02 // SOLANA',
    logCode: 'MOXIE_MARKETS',
    title: 'Moxie Markets',
    role: 'Founder & Lead Product Architect',
    details: [
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC. Built with Rust & Anchor.',
    ],
    links: [{ label: 'Visit moxie.markets', url: 'https://moxie.markets' }],
    wireframeSrc: '/media/moxie-markets-logo.jpg',
    image: '/media/moxie-markets-logo.jpg',
    imageCaption: 'Moxie Markets',
    pin: { x: 500, y: 90, w: 250, tilt: 1.5, paperKind: 'manila', pinColor: 'crimson' },
  },
  {
    id: 'percorium',
    wing: 'projects',
    stamp: 'EXHIBIT 03 // EQUITY',
    logCode: 'PERCORIUM',
    title: 'Percorium',
    role: 'Lead Developer',
    details: [
      'Tokenized equity app on Solana using Jupiter liquidity routing and asset baskets.',
    ],
    links: [{ label: 'Visit Percorium', url: 'https://percorium.vercel.app' }],
    wireframeSrc: '/media/percorium-mark.svg',
    image: '/media/percorium-mark.svg',
    pin: { x: 830, y: 90, w: 245, tilt: -1.6, paperKind: 'memo', pinColor: 'brass' },
  },
  {
    id: 'sabitax',
    wing: 'projects',
    stamp: 'EXHIBIT 04 // TAX ML',
    logCode: 'SABITAX',
    title: 'Sabitax',
    role: 'Founder & Product Developer',
    details: [
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    ],
    links: [{ label: 'Visit Sabitax', url: 'https://sabitax.vercel.app' }],
    wireframeSrc: '/media/sabitax-mark.svg',
    image: '/media/sabitax-mark.svg',
    pin: { x: 1150, y: 130, w: 245, tilt: 2.2, paperKind: 'clipping', pinColor: 'crimson' },
  },
  {
    id: 'injective-nigeria',
    wing: 'projects',
    stamp: 'FILE 05 // INJECTIVE',
    logCode: 'INJECTIVE_NG',
    title: 'Injective Nigeria',
    role: 'Regional Community Manager & Ambassador',
    period: 'Oct 2023 – Jan 2025',
    details: [
      'Managed the Injective Nigeria community and served as an official Injective Ambassador.',
    ],
    pin: { x: 190, y: 340, w: 245, tilt: -2.1, paperKind: 'memo', pinColor: 'brass' },
  },
  {
    id: 'myquantai-ibuild',
    wing: 'projects',
    stamp: 'FILE 06 // iBUILD',
    logCode: 'MYQUANTAI_IBUILD',
    title: 'MyQuantAI — Injective iBUILD',
    role: 'Hackathon Winner',
    details: ['Winner, Injective iBUILD Launch Hackathon (MyQuantAI).'],
    links: [
      {
        label: 'View on X',
        url: 'https://x.com/realpauldpundit/status/1986655416516800616',
      },
    ],
    image: '/media/ibuild-proof.webp',
    imageCaption: 'Injective iBUILD Launch Hackathon — MyQuantAI',
    pin: { x: 210, y: 480, w: 225, tilt: 2.3, paperKind: 'polaroid', pinColor: 'crimson' },
  },
  {
    id: 'academic-thesis',
    wing: 'projects',
    stamp: 'THESIS // FUTO',
    logCode: 'FUTO_THESIS',
    title: 'Academic Thesis (FUTO)',
    role: 'B.Tech Software Engineering Research',
    period: 'Unpublished / Manuscript under peer review',
    details: [
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy',
      'Status: Unpublished / Manuscript under peer review',
    ],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'FUTO Class of 2026',
    pin: { x: 170, y: 670, w: 255, tilt: 1.8, paperKind: 'manila', pinColor: 'brass' },
  },
  {
    id: 'collegexyz-research',
    wing: 'projects',
    stamp: 'BOUNTY // 2026',
    logCode: 'COLLEGEXYZ_2026',
    title: 'CollegeXYZ Research',
    role: 'Global 2nd Runner-Up / 3rd Place',
    period: 'April 2026',
    details: ['Global 2nd Runner-Up / 3rd Place (Aave vs. Morpho bounty).'],
    links: [
      {
        label: 'View on X',
        url: 'https://x.com/college_xyz/status/2069852417618014294',
      },
    ],
    pin: { x: 500, y: 740, w: 245, tilt: -2.0, paperKind: 'memo', pinColor: 'brass' },
  },

  // ── LEADERSHIP ────────────────────────────────────────────────────────────
  {
    id: 'sug-executive-26',
    wing: 'leadership',
    stamp: 'FILE 04 // SUG PRO',
    logCode: 'SUG_EXEC_26',
    title: '26th FUTO SUG PRO',
    role: 'PRO & Director of Information',
    period: 'Jan – Oct 2025',
    details: [
      'Grew official SUG social media by 450% (to 8,000+ followers) in 10 months by updating brand design and launching a website, WhatsApp channel, and suggestion box.',
      'Launched the Digital Governance Initiative (DGI), Online Townhall, Online Shop v2, and Digital Archives Series.',
      'Co-organized the SUG x MTN Campus Invasion Tour (Aug 2025) and handled publicity across student press outlets.',
    ],
    image: '/media/paul-executive.jpg',
    imageCaption: '26th FUTO SUG Executive Council',
    pin: { x: 1120, y: 360, w: 230, tilt: 2.6, paperKind: 'polaroid', pinColor: 'crimson' },
  },
  {
    id: 'sug-src-25',
    wing: 'leadership',
    stamp: 'ACT // 25TH SRC',
    logCode: 'SUG_SRC_25',
    title: '25th FUTO SRC Assembly',
    role: 'Elected Representative (Software Engineering)',
    period: 'Dec 2024',
    details: [
      'Wrote and sponsored the FUTO SUG Virtual Parliamentary Act and the FUTO SUG Hall Director of Health Creation Act.',
      'Served as Chairman, House Committee on Media & Publicity and Secretary, SICT Students Parliamentary Council.',
      'Sat on the Constitutional Review, Ethics & Privileges, and Traditional Affairs committees; received the Most Impactful Representative of the People Award.',
    ],
    image: '/media/cert-src-2024.jpg',
    imageCaption: 'SRC 25th Assembly Certificate of Service (21 Dec 2024)',
    pin: { x: 1140, y: 580, w: 250, tilt: -1.9, paperKind: 'clipping', pinColor: 'brass' },
  },
  {
    id: 'futo-blockchain-club',
    wing: 'leadership',
    stamp: 'CLUB // WEB3',
    logCode: 'FUTO_BLOCKCHAIN',
    title: 'FUTO Blockchain Club',
    role: 'Lead & Co-Founder',
    period: 'Nov 2025 – Present',
    details: [
      'Grew the club from zero to 400+ active students through regular onboarding sessions and study groups.',
      'Hosted blockchain education meetups in partnership with Solana Allstars and Avalanche.',
      'Used prior experience as Injective Nigeria Regional Community Manager and Ambassador to help students prepare for hackathons; spoke at South East Blockchain & Games Week (Sept 2026).',
    ],
    image: '/media/futo-blockchain-club-logo.png',
    imageCaption: 'FUTO Blockchain Club',
    pin: { x: 1100, y: 780, w: 255, tilt: 1.4, paperKind: 'memo', pinColor: 'crimson' },
  },
  {
    id: 'boys-brigade',
    wing: 'leadership',
    stamp: 'SERVICE // BB',
    logCode: 'BOYS_BRIGADE',
    title: "Boys' Brigade (Community Service)",
    category: 'Community Service',
    role: 'Community Service · Officer (Rank: Lieutenant), 2nd Owerri Central Company',
    period: '6–11 Sept 2022',
    details: [
      "Named Best Participant (SSO's Medal Recipient) at the Imo State Council SITC (6–11 Sept 2022).",
      'Trained and drilled youth members in the 2nd Owerri Central Company as a commissioned Lieutenant.',
      'Supported church and local community outreach programs.',
    ],
    links: [
      { label: 'View on Facebook', url: 'https://www.facebook.com/share/p/1HLCSHEW3h/' },
    ],
    pin: { x: 830, y: 890, w: 245, tilt: -2.2, paperKind: 'manila', pinColor: 'brass' },
  },
  {
    id: 'rotaract-futo',
    wing: 'leadership',
    stamp: 'SERVICE // D9142',
    logCode: 'ROTARACT_FUTO',
    title: 'Rotaract Club (Community Service)',
    category: 'Community Service',
    role: 'Community Service · Active Member (District 9142 Nigeria)',
    details: [
      'Took part in the FUTO Tree Planting Exercise with fellow members.',
      'Supported District 9142 community service projects.',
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
    pin: { x: 1160, y: 940, w: 240, tilt: 2.1, paperKind: 'clipping', pinColor: 'crimson' },
  },

  // ── MEDIA & WRITING ───────────────────────────────────────────────────────
  {
    id: 'hot-fm-owerri',
    wing: 'media',
    stamp: 'ON AIR // 99.5 FM',
    logCode: 'HOT_995_FM',
    title: 'Hot 99.5 FM Owerri',
    role: 'Sports media broadcaster & analyst as Paul The Pundit',
    details: [
      'Sports media broadcaster & analyst as Paul The Pundit.',
      'Substack: https://substack.com/@paulthepundit',
    ],
    links: [
      { label: 'View on Facebook', url: 'https://www.facebook.com/share/1HD1Bd9GsK/' },
      { label: 'Read on Substack', url: 'https://substack.com/@paulthepundit' },
    ],
    pin: { x: 160, y: 870, w: 240, tilt: -3.0, paperKind: 'memo', pinColor: 'crimson' },
  },
  {
    id: 'fssj-journalism',
    wing: 'media',
    stamp: 'PRESS // PUNCH',
    logCode: 'FSSJ_NUCJ_PRESS',
    title: 'FSSJ / NUCJ & Punch News',
    role: 'Coordinator, Assistant Secretary General & Editorial Team Member',
    period: '2022 – 2025',
    details: [
      'FUTO Society of Students Journalists (FSSJ / NUCJ): Coordinator, Assistant Secretary General & Editorial Team Member (2022 – 2025). Published numerous articles as a member of the editorial team; organized Journalism Week advocating for the rebuilding of FUTO access roads, which was featured in Punch News.',
      'Publications: Founder of The Odyssey & AKUKO ALUTA.',
    ],
    links: [
      {
        label: 'Read Punch News',
        url: 'https://punchng.com/futo-students-cry-out-over-dilapidated-access-roads-insecurity/?amp',
      },
    ],
    image: '/media/cert-fssj-2026.jpg',
    imageCaption: 'FSSJ / NUCJ Award of Service (13 Dec 2026)',
    pin: { x: 460, y: 910, w: 245, tilt: 2.0, paperKind: 'clipping', pinColor: 'brass' },
  },

  // ── ACHIEVEMENTS ──────────────────────────────────────────────────────────
  {
    id: 'informatics-olympiad',
    wing: 'achievements',
    stamp: 'MEDAL // GOLD',
    logCode: 'NOI_GOLD_2020',
    title: 'Nigerian Olympiad (Gold)',
    role: 'Imo State Gold Medallist',
    period: '2019/2020',
    details: ['2019/2020 Nigerian Olympiad in Informatics: Imo State Gold Medallist.'],
    links: [
      {
        label: 'View Official Result',
        url: 'https://www.scribd.com/document/587971279/2019-2020-First-Round-Olympiad-Result',
      },
    ],
    pin: { x: 610, y: 220, w: 240, tilt: -1.8, paperKind: 'manila', pinColor: 'brass' },
  },
  {
    id: 'spelling-bee',
    wing: 'achievements',
    stamp: 'HONOURS // SPORTS',
    logCode: 'BEE_SPORTS_EDU',
    title: 'Nigeria Spelling Bee & Sports',
    role: 'Abia State Qualifier · 6x SUG Olympian',
    period: '2017/18 – 2026',
    details: [
      '2017/18 Nigeria Spelling Bee (Abia State Qualifier).',
      "FUTO Athletics & Mind Sports: 6x SUG Olympian, 7x Anglican Chapel Games Medallist, 3x Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean's Cup & HOD's Cup Runner-Up), Table Tennis, Sprinting.",
      'Education: B.Tech Software Engineering, FUTO (Kaizen Class of 2026, Second Class Honours, Upper Division). High School: Sports Prefect, Alvana (2020/2021).',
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
    pin: { x: 900, y: 220, w: 215, tilt: 2.5, paperKind: 'polaroid', pinColor: 'crimson' },
  },
];

/**
 * Exact sagging string topology:
 * - Nigerian Olympiad (Gold) -> Home -> Graben Labs
 * - Injective Nigeria -> MyQuantAI (iBUILD) -> Moxie Markets -> Academic Thesis (FUTO)
 * - Injective Nigeria -> FUTO Blockchain Club
 * - 25th FUTO SRC Assembly -> 26th FUTO SUG PRO -> Hot 99.5 FM Owerri
 * - Boys' Brigade <-> Rotaract Club
 */
export const BOARD_THREADS: BoardThread[] = [
  { id: 't-olympiad-home', from: 'informatics-olympiad', to: 'home' },
  { id: 't-home-graben', from: 'home', to: 'graben-labs' },
  { id: 't-injective-ibuild', from: 'injective-nigeria', to: 'myquantai-ibuild' },
  { id: 't-ibuild-moxie', from: 'myquantai-ibuild', to: 'moxie-markets' },
  { id: 't-moxie-thesis', from: 'moxie-markets', to: 'academic-thesis' },
  { id: 't-injective-club', from: 'injective-nigeria', to: 'futo-blockchain-club' },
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

export const FALLBACK_PUZZLE_SCORES: PuzzleScore[] = [];
