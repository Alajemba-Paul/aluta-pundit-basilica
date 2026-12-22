export type WingId =
  | 'home'
  | 'projects'
  | 'leadership'
  | 'media'
  | 'achievements'
  | 'guestbook'
  | 'contact';

export interface ExhibitMedia {
  src: string;
  caption: string;
  alt: string;
}

export interface ExhibitLink {
  label: string;
  url: string;
}

export interface Exhibit {
  id: string;
  wing: Exclude<WingId, 'home' | 'guestbook' | 'contact'>;
  title: string;
  subtitle: string;
  role: string;
  period?: string;
  category?: string;
  summary: string;
  details: string[];
  links?: ExhibitLink[];
  image?: string;
  imageCaption?: string;
  gallery?: ExhibitMedia[];
  pedestalPosition: [number, number, number];
  accent?: 'gold' | 'porphyry' | 'emerald' | 'sapphire';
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

export interface WingMeta {
  id: WingId;
  label: string;
  shortLabel: string;
  mapLabel: string;
  roomTitle: string;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  mapPos: [number, number];
}

export interface GuestbookEntry {
  id: number | string;
  name: string;
  message: string;
  created_at: string;
}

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

export const WINGS: WingMeta[] = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    mapLabel: 'Dome',
    roomTitle: 'Center Dome',
    description: 'Paul Uzochukwu Alajemba — facing the six north works.',
    // Frames the 6 north plinths cleanly in the upper two-thirds on 390x844
    cameraPosition: [0, 4.15, -3.4],
    cameraTarget: [0, 1.55, -13.6],
    mapPos: [50, 50],
  },
  {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    mapLabel: 'North',
    roomTitle: 'North Wing',
    description: 'Blockchain protocols, software products, and research.',
    cameraPosition: [0, 3.2, -5.2],
    cameraTarget: [0, 1.75, -14.8],
    mapPos: [50, 16],
  },
  {
    id: 'leadership',
    label: 'Leadership',
    shortLabel: 'Leadership',
    mapLabel: 'East',
    roomTitle: 'East Wing',
    description: 'Governance, student representation, and community service.',
    cameraPosition: [5.4, 3.1, 0.2],
    cameraTarget: [15.2, 1.9, 0],
    mapPos: [84, 50],
  },
  {
    id: 'media',
    label: 'Media & Writing',
    shortLabel: 'Media',
    mapLabel: 'West',
    roomTitle: 'West Wing',
    description: 'Sports broadcast, campus journalism, and essays.',
    cameraPosition: [-5.4, 3.1, 0.2],
    cameraTarget: [-15.2, 1.9, 0],
    mapPos: [16, 50],
  },
  {
    id: 'achievements',
    label: 'Achievements',
    shortLabel: 'Awards',
    mapLabel: 'South',
    roomTitle: 'South Wing',
    description: 'Olympiad gold, spelling bee, athletics, and education.',
    cameraPosition: [0, 3.1, 6.2],
    cameraTarget: [0, 1.85, 16.0],
    mapPos: [50, 84],
  },
  {
    id: 'guestbook',
    label: 'Guestbook',
    shortLabel: 'Guestbook',
    mapLabel: 'Alcove',
    roomTitle: 'South-East Alcove',
    description: 'Visitor wall backed by Cloudflare D1.',
    cameraPosition: [5.8, 3.0, 5.8],
    cameraTarget: [12.8, 2.5, 11.8],
    mapPos: [78, 76],
  },
  {
    id: 'contact',
    label: 'Contact',
    shortLabel: 'Contact',
    mapLabel: 'Altar',
    roomTitle: 'Exit Altar',
    description: 'Direct email and official profiles.',
    cameraPosition: [-5.6, 3.0, 5.6],
    cameraTarget: [-12.2, 1.8, 11.4],
    mapPos: [22, 76],
  },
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

export const EXHIBITS: Exhibit[] = [
  // ── PROJECTS (NORTH WING — first 6 composed in two clean rows for the home frame) ──
  {
    id: 'graben-labs',
    wing: 'projects',
    title: 'Graben Labs',
    subtitle: 'AI & Blockchain R&D Lab',
    role: 'Founder, Lead & Venture Architect',
    summary:
      "AI & Blockchain R&D Lab building Internet Capital Markets, public goods, and infrastructure for Africa's digital economy",
    details: [
      "AI & Blockchain R&D Lab building Internet Capital Markets, public goods, and infrastructure for Africa's digital economy",
    ],
    links: [
      { label: 'View on LinkedIn', url: 'https://www.linkedin.com/company/grabenlabs' },
    ],
    image: '/media/graben-labs-logo.jpg',
    imageCaption: 'Graben Labs',
    pedestalPosition: [-3.4, 0, -11.4],
    accent: 'gold',
  },
  {
    id: 'moxie-markets',
    wing: 'projects',
    title: 'Moxie Markets',
    subtitle: 'Prediction Market Perps on Solana',
    role: 'Founder & Lead Product Architect',
    summary:
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC. Built with Rust & Anchor.',
    details: [
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC. Built with Rust & Anchor.',
    ],
    links: [{ label: 'Visit moxie.markets', url: 'https://moxie.markets' }],
    pedestalPosition: [0, 0, -11.8],
    accent: 'gold',
  },
  {
    id: 'percorium',
    wing: 'projects',
    title: 'Percorium',
    subtitle: 'Tokenized Equity App on Solana',
    role: 'Lead Developer',
    summary:
      'Tokenized equity app on Solana integrating Jupiter liquidity routing and asset baskets.',
    details: [
      'Tokenized equity app on Solana integrating Jupiter liquidity routing and asset baskets.',
    ],
    links: [{ label: 'Visit Percorium', url: 'https://percorium.vercel.app' }],
    pedestalPosition: [3.4, 0, -11.4],
    accent: 'porphyry',
  },
  {
    id: 'sabitax',
    wing: 'projects',
    title: 'Sabitax',
    subtitle: 'Nigerian Tax Tool',
    role: 'Founder & Product Developer',
    summary:
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    details: [
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    ],
    links: [{ label: 'Visit Sabitax', url: 'https://sabitax.vercel.app' }],
    pedestalPosition: [-3.4, 0, -15.2],
    accent: 'emerald',
  },
  {
    id: 'injective-contributor',
    wing: 'projects',
    title: 'Injective Ambassador & Ecosystem Contributor',
    subtitle: 'Injective iBUILD Launch Hackathon Winner',
    role: 'Regional Community Lead (Oct 2023 – Jan 2025) & Hackathon Winner',
    period: 'Oct 2023 – Jan 2025',
    summary: 'Winner, Injective iBUILD Launch Hackathon (MyQuantAI).',
    details: [
      'Winner, Injective iBUILD Launch Hackathon (MyQuantAI).',
    ],
    links: [
      {
        label: 'View on X',
        url: 'https://x.com/realpauldpundit/status/1986655416516800616',
      },
    ],
    image: '/media/ibuild-proof.webp',
    imageCaption: 'Injective iBUILD Launch Hackathon — MyQuantAI',
    pedestalPosition: [0, 0, -15.6],
    accent: 'gold',
  },
  {
    id: 'collegexyz-research',
    wing: 'projects',
    title: 'CollegeXYZ Research Competition',
    subtitle: 'Aave vs. Morpho bounty',
    role: 'Global 2nd Runner-Up / 3rd Place',
    period: 'April 2026',
    summary: 'Global 2nd Runner-Up / 3rd Place (Aave vs. Morpho bounty).',
    details: [
      'Global 2nd Runner-Up / 3rd Place (Aave vs. Morpho bounty).',
    ],
    links: [
      {
        label: 'View on X',
        url: 'https://x.com/college_xyz/status/2069852417618014294',
      },
    ],
    pedestalPosition: [3.4, 0, -15.2],
    accent: 'sapphire',
  },
  {
    id: 'academic-thesis',
    wing: 'projects',
    title: 'Academic Thesis (FUTO)',
    subtitle: 'Unpublished / Manuscript under peer review',
    role: 'Lead Author',
    period: 'Unpublished / Manuscript under peer review',
    summary:
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy',
    details: [
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy',
      'Status: Unpublished / Manuscript under peer review',
    ],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'FUTO Class of 2026',
    pedestalPosition: [-6.8, 0, -13.6],
    accent: 'porphyry',
  },

  // ── LEADERSHIP (EAST WING) ────────────────────────────────────────────────
  {
    id: 'sug-executive-26',
    wing: 'leadership',
    title: '26th FUTO SUG Executive Council',
    subtitle: 'PRO & Director of Information',
    role: 'PRO & Director of Information',
    period: 'Jan – Oct 2025',
    summary:
      'Grew official SUG social media reach by 450% (to 8,000+ followers) within 10 months.',
    details: [
      'Grew official SUG social media reach by 450% (to 8,000+ followers) within 10 months by rebranding union communications and launching a dedicated website, WhatsApp channel, and digital suggestion box.',
      'Digitized student-government transparency by launching the Digital Governance Initiative (DGI), Online Townhall, Online Shop v2, and Digital Archives Series to serve the entire campus community.',
      'Drove peak campus engagement by co-organizing the SUG x MTN Campus Invasion Tour (Aug 2025) and coordinating university-wide publicity across student press outlets.',
    ],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'Oath of Office and graduation honors',
    pedestalPosition: [13.2, 0, -4.6],
    accent: 'gold',
  },
  {
    id: 'sug-src-25',
    wing: 'leadership',
    title: '25th FUTO SUG Assembly (SRC)',
    subtitle: 'Elected Representative (Software Engineering)',
    role: 'Elected Representative (Software Engineering)',
    period: 'Dec 2024',
    summary:
      'Represented the Software Engineering constituency in the student legislature.',
    details: [
      'Represented the Software Engineering constituency in the student legislature by authoring and sponsoring the FUTO SUG Virtual Parliamentary Act and the FUTO SUG Hall Director of Health Creation Act.',
      'Strengthened parliamentary reporting as Chairman, House Committee on Media & Publicity and Secretary, SICT Students Parliamentary Council, ensuring timely public access to legislative proceedings.',
      'Shaped union governance by serving across the Constitutional Review, Ethics & Privileges, and Traditional Affairs committees, earning the Most Impactful Representative of the People Award.',
    ],
    image: '/media/cert-src-2024.jpg',
    imageCaption: 'SRC 25th Assembly Certificate of Service (21 Dec 2024)',
    pedestalPosition: [14.8, 0, -1.6],
    accent: 'porphyry',
  },
  {
    id: 'futo-blockchain-club',
    wing: 'leadership',
    title: 'FUTO Blockchain Club',
    subtitle: 'Lead & Co-Founder',
    role: 'Lead & Co-Founder',
    period: 'Nov 2025 – Present',
    summary:
      "Built the university's fastest-growing Web3 hub from scratch, scaling membership to 400+ active students.",
    details: [
      "Built the university's fastest-growing Web3 hub from scratch, scaling membership to 400+ active students by organizing recurring technical onboarding sessions and developer study groups.",
      'Connected student builders to global ecosystems by leveraging prior experience as Injective Nigeria Regional Community Lead and Injective Ambassador to facilitate hackathon readiness and ecosystem awareness.',
      'Expanded regional visibility by speaking at South East Blockchain & Games Week (Sept 2026) and mentoring peers across Solana, DeFi research, and smart contract engineering.',
    ],
    pedestalPosition: [11.2, 0, 0.2],
    accent: 'gold',
  },
  {
    id: 'boys-brigade',
    wing: 'leadership',
    title: "Boys' Brigade Nigeria",
    subtitle: 'Community Service',
    role: 'Community Service · Officer (Rank: Lieutenant), 2nd Owerri Central Company',
    category: 'Community Service',
    period: '6–11 Sept 2022',
    summary:
      "Best Participant (SSO's Medal Recipient) at the Imo State Council SITC (6–11 Sept 2022).",
    details: [
      "Earned Best Participant (SSO's Medal Recipient) at the Imo State Council State Integrated Leadership Training Course (SITC 2022, 6–11 Sept 2022) by ranking top among peer trainees in leadership, drill, and civic discipline.",
      'Mentored and drilled youth members across the 2nd Owerri Central Company as a commissioned Lieutenant, reinforcing structured teamwork, ethics, and community responsibility.',
      'Supported local church and community outreach initiatives through coordinated service programs and disciplined organizational leadership.',
    ],
    links: [
      { label: 'View on Facebook', url: 'https://www.facebook.com/share/p/1HLCSHEW3h/' },
    ],
    pedestalPosition: [14.8, 0, 1.8],
    accent: 'sapphire',
  },
  {
    id: 'rotaract-futo',
    wing: 'leadership',
    title: 'Rotaract Club of FUTO',
    subtitle: 'Community Service',
    role: 'Community Service · Active Member (District 9142 Nigeria)',
    category: 'Community Service',
    summary:
      'Active Member (District 9142 Nigeria) — FUTO Tree Planting Exercise and community project execution.',
    details: [
      'Contributed to campus environmental sustainability by actively executing the FUTO Tree Planting Exercise alongside fellow Rotaractors.',
      'Supported community development and fellowship execution across District 9142 service projects, backed by official membership certification.',
      'Strengthened cross-campus civic impact by bridging student leadership networks with Rotaract outreach goals.',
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
    pedestalPosition: [13.2, 0, 4.8],
    accent: 'emerald',
  },

  // ── MEDIA & WRITING (WEST WING) ───────────────────────────────────────────
  {
    id: 'hot-fm-owerri',
    wing: 'media',
    title: 'Hot 99.5 FM Owerri',
    subtitle: 'Sports media broadcaster & analyst as Paul The Pundit',
    role: 'Sports media broadcaster & analyst as Paul The Pundit',
    summary: 'Sports media broadcaster & analyst as Paul The Pundit.',
    details: ['Sports media broadcaster & analyst as Paul The Pundit.'],
    links: [
      { label: 'View on Facebook', url: 'https://www.facebook.com/share/1HD1Bd9GsK/' },
    ],
    pedestalPosition: [-13.6, 0, -4.0],
    accent: 'porphyry',
  },
  {
    id: 'fssj-journalism',
    wing: 'media',
    title: 'FUTO Society of Students Journalists (FSSJ / NUJ)',
    subtitle: 'Coordinator & Assistant Secretary General',
    role: 'Coordinator & Assistant Secretary General',
    period: '2022 – 2025',
    summary: 'Coordinator & Assistant Secretary General (2022 – 2025).',
    details: ['Coordinator & Assistant Secretary General (2022 – 2025).'],
    image: '/media/cert-fssj-2026.jpg',
    imageCaption: 'FSSJ / NUJ Award of Service (13 Dec 2026)',
    pedestalPosition: [-14.8, 0, -0.5],
    accent: 'gold',
  },
  {
    id: 'publications-press',
    wing: 'media',
    title: 'Publications & Press',
    subtitle: 'The Odyssey, AKUKO ALUTA & Punch News',
    role: 'Founder & Co-Host',
    summary:
      'Founder of The Odyssey & AKUKO ALUTA; Co-Host of Rebuild FUTO Roads Journalism Week (Punch News).',
    details: [
      'Founder of The Odyssey & AKUKO ALUTA; Co-Host of Rebuild FUTO Roads Journalism Week (Punch News).',
    ],
    links: [
      {
        label: 'Read Punch News',
        url: 'https://punchng.com/futo-students-cry-out-over-dilapidated-access-roads-insecurity/?amp',
      },
    ],
    pedestalPosition: [-14.6, 0, 3.0],
    accent: 'porphyry',
  },
  {
    id: 'substack-writing',
    wing: 'media',
    title: 'Substack',
    subtitle: '@paulthepundit',
    role: 'Writer',
    summary: 'https://substack.com/@paulthepundit',
    details: ['Essays and commentary at substack.com/@paulthepundit.'],
    links: [{ label: 'Read on Substack', url: 'https://substack.com/@paulthepundit' }],
    pedestalPosition: [-11.0, 0, 0.2],
    accent: 'sapphire',
  },

  // ── ACHIEVEMENTS (SOUTH WING) ─────────────────────────────────────────────
  {
    id: 'informatics-olympiad',
    wing: 'achievements',
    title: '2019/2020 Nigerian Olympiad in Informatics',
    subtitle: 'Imo State Gold Medallist',
    role: 'Imo State Gold Medallist',
    period: '2019/2020',
    summary: 'Imo State Gold Medallist.',
    details: ['Imo State Gold Medallist.'],
    links: [
      {
        label: 'View Official Result',
        url: 'https://www.scribd.com/document/587971279/2019-2020-First-Round-Olympiad-Result',
      },
    ],
    pedestalPosition: [-4.6, 0, 14.2],
    accent: 'gold',
  },
  {
    id: 'spelling-bee',
    wing: 'achievements',
    title: '2017/18 Nigeria Spelling Bee (Abia State Qualifier)',
    subtitle: 'Abia State Qualifier',
    role: 'Abia State Qualifier',
    period: '2017/18',
    summary: 'Abia State Qualifier.',
    details: ['Abia State Qualifier.'],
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
    ],
    pedestalPosition: [-1.5, 0, 15.2],
    accent: 'porphyry',
  },
  {
    id: 'athletics-mind-sports',
    wing: 'achievements',
    title: 'FUTO Athletics & Mind Sports',
    subtitle: '6x SUG Olympian · 7x Anglican Chapel Games Medallist',
    role: 'Competitor',
    summary:
      "6x SUG Olympian, 7x Anglican Chapel Games Medallist, 3x Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean's Cup & HOD's Cup Runner-Up), Table Tennis, Sprinting.",
    details: [
      "6x SUG Olympian, 7x Anglican Chapel Games Medallist, 3x Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean's Cup & HOD's Cup Runner-Up), Table Tennis, Sprinting.",
    ],
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'Academic & athletic medals — Class of 2026',
    pedestalPosition: [1.6, 0, 15.2],
    accent: 'gold',
  },
  {
    id: 'education-honours',
    wing: 'achievements',
    title: 'Education',
    subtitle: 'B.Tech Software Engineering, FUTO',
    role: 'Kaizen Class of 2026, Second Class Honours, Upper Division',
    period: '2020–2026',
    summary:
      'B.Tech Software Engineering, FUTO (Kaizen Class of 2026, Second Class Honours, Upper Division). High School: Sports Prefect, Alvana (2020/2021).',
    details: [
      'B.Tech Software Engineering, FUTO (Kaizen Class of 2026, Second Class Honours, Upper Division). High School: Sports Prefect, Alvana (2020/2021).',
    ],
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'B.Tech Software Engineering — Kaizen Class of 2026',
    pedestalPosition: [4.7, 0, 14.2],
    accent: 'emerald',
  },
];

export const CLUB_CRESTS = [
  {
    id: 'man-utd',
    name: 'Manchester United FC',
    motto: 'Glory, Glory',
    primary: '#8B1E1E',
    secondary: '#D4AF37',
    monogram: 'MUFC',
    position: [-6.8, 2.35, 16.8] as [number, number, number],
    rotation: [0, Math.PI * 0.85, 0] as [number, number, number],
  },
  {
    id: 'heartland-fc',
    name: 'Heartland FC, Owerri',
    motto: 'Naze Millionaires',
    primary: '#1A3E7A',
    secondary: '#F4EEE3',
    monogram: 'HFC',
    position: [6.8, 2.35, 16.8] as [number, number, number],
    rotation: [0, -Math.PI * 0.85, 0] as [number, number, number],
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
    message: 'Welcome. Leave your mark on the wall.',
    created_at: '2026-12-22T00:00:00Z',
  },
];
