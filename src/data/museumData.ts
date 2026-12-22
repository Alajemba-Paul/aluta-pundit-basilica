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
  badge?: string;
  summary: string;
  details: string[];
  tags: string[];
  links?: ExhibitLink[];
  image?: string;
  imageCaption?: string;
  /** Optional SVG/logo rendered via 4D WireframeObject GLSL shader in drawer */
  wireframeSrc?: string;
  gallery?: ExhibitMedia[];
  /** Optional YouTube/embed URL opened strictly on demand */
  videoUrl?: string;
  /** World-space pedestal offset */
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
  roomTitle: string;
  compass: string;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  /** Normalized minimap coordinates (0–100) */
  mapPos: [number, number];
}

export interface GuestbookEntry {
  id: number | string;
  name: string;
  message: string;
  created_at: string;
}

export const IDENTITY = {
  fullName: 'Paul Uzochukwu Alajemba',
  brand: 'Paul The Pundit',
  monogram: 'PA',
  subtitle: 'Software Engineer · Web3 Builder · Community Leader · Broadcaster',
  location: 'Owerri, Imo State, Nigeria',
  email: 'paulthepundit@gmail.com',
  portrait: '/media/paul-portrait.webp',
  secondaryPortraits: [
    {
      src: '/media/paul-triumph.jpg',
      caption: 'Triumph — 5 Years of Trials (FUTO Class of 2026)',
      alt: 'Paul Uzochukwu Alajemba in graduation gown with awards and sash',
    },
    {
      src: '/media/paul-graduate-medals.jpg',
      caption: 'B.Tech Software Engineering — Kaizen Class of 2026 with athletic & academic medals',
      alt: 'Paul Uzochukwu Alajemba holding his degree scroll wearing medals',
    },
    {
      src: '/media/paul-executive.jpg',
      caption: 'Executive Portrait — Software Engineer & Community Leader',
      alt: 'Black and white executive portrait of Paul Uzochukwu Alajemba in double-breasted suit',
    },
  ] as ExhibitMedia[],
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
    roomTitle: 'Center Dome',
    compass: 'Center',
    description:
      'A sacred 4D digital Hagia Sophia uniting software engineering, Web3 systems, civic leadership, broadcast media, and achievement.',
    cameraPosition: [0, 3.7, 13.6],
    cameraTarget: [0, 2.8, -1.6],
    mapPos: [50, 50],
  },
  {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    roomTitle: 'North Wing',
    compass: 'North',
    description:
      'Blockchain protocols, full-stack products, AI & R&D ventures, academic research, and the Tech Stack Mosaic.',
    cameraPosition: [0, 3.1, -5.2],
    cameraTarget: [0, 2.0, -16.8],
    mapPos: [50, 16],
  },
  {
    id: 'leadership',
    label: 'Leadership',
    shortLabel: 'Leadership',
    roomTitle: 'East Wing',
    compass: 'East',
    description:
      'Executive governance, student parliament, Boys’ Brigade service, Rotaract community execution, and campus Web3 ecosystems.',
    cameraPosition: [5.4, 3.0, 0.5],
    cameraTarget: [15.5, 2.0, 0],
    mapPos: [84, 50],
  },
  {
    id: 'media',
    label: 'Media & Writing',
    shortLabel: 'Media',
    roomTitle: 'West Wing',
    compass: 'West',
    description:
      'Broadcast sports analysis on Hot 99.5 FM Owerri, campus journalism leadership, publications founded, and Substack essays.',
    cameraPosition: [-5.4, 3.0, 0.5],
    cameraTarget: [-15.5, 2.0, 0],
    mapPos: [16, 50],
  },
  {
    id: 'achievements',
    label: 'Achievements',
    shortLabel: 'Awards',
    roomTitle: 'South Wing',
    compass: 'South',
    description:
      'Gold-medal informatics origins, national spelling bee milestones, university athletics, mind sports, and B.Tech honours.',
    cameraPosition: [0, 3.1, 6.2],
    cameraTarget: [0, 1.9, 16.5],
    mapPos: [50, 84],
  },
  {
    id: 'guestbook',
    label: 'Guestbook',
    shortLabel: 'Guestbook',
    roomTitle: 'South-East Alcove',
    compass: 'SE',
    description:
      'Illuminated stone wall lined with gold-framed etched signature plaques. One signature per IP via Cloudflare D1.',
    cameraPosition: [5.8, 3.0, 5.8],
    cameraTarget: [13.2, 2.4, 12.2],
    mapPos: [78, 76],
  },
  {
    id: 'contact',
    label: 'Contact',
    shortLabel: 'Contact',
    roomTitle: 'Exit Altar',
    compass: 'SW',
    description:
      'Direct links for software engineering roles, Web3 architecture, research collaborations, speaking, and sports media.',
    cameraPosition: [-5.6, 3.0, 5.6],
    cameraTarget: [-12.6, 2.0, 11.8],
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
      'Git / Git CLI',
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
  // ── 2. PROJECTS (NORTH WING) ──────────────────────────────────────────────
  {
    id: 'graben-labs',
    wing: 'projects',
    title: 'Graben Labs',
    subtitle: 'AI & Blockchain R&D Lab',
    role: 'Founder, Lead & Venture Architect',
    badge: 'Flagship Venture',
    summary:
      "AI & Blockchain R&D Lab building Internet Capital Markets, public goods, and infrastructure for Africa's digital economy",
    details: [],
    tags: ['AI', 'Blockchain R&D', 'Internet Capital Markets', 'Public Goods'],
    links: [
      { label: 'View on LinkedIn', url: 'https://www.linkedin.com/company/grabenlabs' },
    ],
    image: '/media/graben-labs-logo.jpg',
    imageCaption: 'Graben Labs Official Emblem',
    wireframeSrc: '/media/graben-labs-logo.jpg',
    pedestalPosition: [-6.4, 0, -13.6],
    accent: 'gold',
  },
  {
    id: 'moxie-markets',
    wing: 'projects',
    title: 'Moxie Markets',
    subtitle: 'Prediction Market Perps on Solana',
    role: 'Founder & Lead Product Architect',
    badge: 'Solana Devnet',
    summary:
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC. Built with Rust & Anchor.',
    details: [],
    tags: ['Solana', 'Rust', 'Anchor', 'USDC', 'Perps'],
    links: [{ label: 'Visit Moxie Markets', url: 'https://moxie.markets' }],
    wireframeSrc: '/media/moxie-mark.svg',
    pedestalPosition: [-3.2, 0, -15.0],
    accent: 'gold',
  },
  {
    id: 'percorium',
    wing: 'projects',
    title: 'Percorium',
    subtitle: 'Tokenized Equity App on Solana',
    role: 'Lead Developer',
    badge: 'Solana DeFi',
    summary:
      'Tokenized equity app on Solana integrating Jupiter liquidity routing and asset baskets.',
    details: [],
    tags: ['Solana', 'Jupiter', 'TypeScript', 'Asset Baskets'],
    links: [{ label: 'Open Percorium', url: 'https://percorium.vercel.app' }],
    wireframeSrc: '/media/percorium-mark.svg',
    pedestalPosition: [0, 0, -15.6],
    accent: 'porphyry',
  },
  {
    id: 'sabitax',
    wing: 'projects',
    title: 'Sabitax',
    subtitle: 'Nigerian Tax Tool',
    role: 'Founder & Product Developer',
    badge: 'AI + FinTech',
    summary:
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    details: [],
    tags: ['Python', 'ML Classification', 'Backend APIs', 'Database Schemas', 'Chat UI'],
    links: [{ label: 'Visit Sabitax', url: 'https://sabitax.vercel.app' }],
    wireframeSrc: '/media/sabitax-mark.svg',
    pedestalPosition: [3.2, 0, -15.0],
    accent: 'emerald',
  },
  {
    id: 'injective-contributor',
    wing: 'projects',
    title: 'Injective Ambassador & Ecosystem Contributor',
    subtitle: 'Injective Nigeria & iBUILD Winner (MyQuantAI)',
    role: 'Regional Community Lead · Winner, iBUILD',
    period: 'Oct 2023–Jan 2025',
    badge: 'Hackathon Winner',
    summary:
      'Regional Community Lead for Injective Nigeria (Oct 2023–Jan 2025) & Winner, Injective iBUILD Launch Hackathon (MyQuantAI).',
    details: [
      'Injective CEO Eric Chen (@ericinjective): “Love the concept!”',
    ],
    tags: ['Injective', 'iBUILD', 'MyQuantAI', 'Community Lead'],
    links: [
      {
        label: 'View Announcement on X',
        url: 'https://x.com/realpauldpundit/status/1986655416516800616',
      },
    ],
    image: '/media/ibuild-proof.webp',
    imageCaption: 'Injective CEO Eric Chen (@ericinjective) reacting to MyQuantAI',
    pedestalPosition: [6.4, 0, -13.6],
    accent: 'gold',
  },
  {
    id: 'academic-thesis',
    wing: 'projects',
    title: 'Academic Thesis (FUTO)',
    subtitle: 'Undergraduate Research Manuscript',
    role: 'Lead Author',
    badge: 'Under Peer Review',
    summary:
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy',
    details: [
      'Supervised by Engr. Dr. A. I. Erike; project partner: Alugbue Obinna Kennedy.',
      'Status: Unpublished / Manuscript under peer review.',
    ],
    tags: ['Thesis', 'FUTO', 'Prediction Markets', 'Peer Review'],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'FUTO Class of 2026 — “Triumph: 5 Years of Trials”',
    pedestalPosition: [-3.8, 0, -11.0],
    accent: 'porphyry',
  },
  {
    id: 'collegexyz-research',
    wing: 'projects',
    title: 'CollegeXYZ Research Competition (2026)',
    subtitle: 'Aave vs. Morpho Bounty · April 2026',
    role: 'Global 2nd Runner-Up / 3rd Place',
    period: 'April 2026',
    badge: '3rd Place Global',
    summary:
      'Global 2nd Runner-Up / 3rd Place (Aave vs. Morpho bounty, April 2026).',
    details: [],
    tags: ['DeFi Research', 'Aave', 'Morpho', 'Global Award'],
    links: [
      {
        label: 'View on X',
        url: 'https://x.com/college_xyz/status/2069852417618014294',
      },
    ],
    pedestalPosition: [3.8, 0, -11.0],
    accent: 'sapphire',
  },

  // ── 3. LEADERSHIP (EAST WING) ─────────────────────────────────────────────
  {
    id: 'sug-executive-26',
    wing: 'leadership',
    title: '26th FUTO SUG Executive Council',
    subtitle: 'PRO & Director of Information',
    role: 'PRO & Director of Information',
    period: 'Jan–Oct 2025',
    badge: '+450% Growth',
    summary:
      'PRO & Director of Information (Jan–Oct 2025). Rebranded & grew socials 450% (8,000+ followers), Digital Governance Initiative, website, co-organized SUG x MTN Campus Invasion Tour (Aug 2025).',
    details: [],
    tags: ['FUTO SUG', 'Digital Governance', 'PR Strategy', 'MTN Tour'],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'Oath of Office, trophies, sash & graduation portrait',
    pedestalPosition: [13.4, 0, -6.2],
    accent: 'gold',
  },
  {
    id: 'sug-src-25',
    wing: 'leadership',
    title: '25th FUTO SUG Assembly (SRC)',
    subtitle: 'Students’ Representative Council',
    role: 'Elected Representative (Software Engineering)',
    period: '2024',
    badge: 'Certified Service',
    summary:
      'Elected Representative (Software Engineering); Chairman, Media & Publicity Committee; Secretary, SICT Parliamentary Council.',
    details: [
      'Certificate of Service dated 21 Dec 2024, signed by Speaker Rt. Hon. Uzodinma Prisca Chinonyerem & Dean Prof. C. E. Orji.',
    ],
    tags: ['Parliament', 'SRC', 'Media & Publicity', 'SICT'],
    image: '/media/cert-src-2024.jpg',
    imageCaption: 'SRC 25th Assembly Certificate of Service (21 Dec 2024)',
    pedestalPosition: [14.15, 0, -3.8],
    accent: 'porphyry',
  },
  {
    id: 'boys-brigade',
    wing: 'leadership',
    title: "Boys' Brigade Nigeria (Officer & Community Service)",
    subtitle: '2nd Owerri Central Company',
    role: 'Officer, Rank: Lieutenant',
    period: '6–11 Sept 2022',
    badge: 'Lieutenant',
    summary:
      "Officer, Rank: Lieutenant, 2nd Owerri Central Company; Best Participant (SSO's Medal Recipient), Imo State Council SITC (6–11 Sept 2022, Holy Trinity Anglican Church, Oru, Ahiara Mbaise).",
    details: [],
    tags: ["Boys' Brigade", 'Lieutenant', "SSO's Medal", 'Imo State'],
    links: [
      {
        label: 'View Post on Facebook',
        url: 'https://www.facebook.com/share/p/1HLCSHEW3h/',
      },
    ],
    pedestalPosition: [12.15, 0, -1.15],
    accent: 'sapphire',
  },
  {
    id: 'rotaract-futo',
    wing: 'leadership',
    title: 'Rotaract Club of FUTO (Community Service)',
    subtitle: 'District 9142 Nigeria',
    role: 'Member & Community Service Volunteer',
    badge: 'District 9142',
    summary:
      'District 9142 Nigeria. Participated in the FUTO Tree Planting Exercise and community project execution.',
    details: [],
    tags: ['Rotaract', 'District 9142', 'Tree Planting', 'Community Service'],
    image: '/media/cert-rotaract.jpg',
    imageCaption: 'Rotaract Club of FUTO Certificate of Membership',
    gallery: [
      {
        src: '/media/rotaract-tree-planting.jpg',
        caption: 'FUTO Tree Planting Exercise',
        alt: 'Paul Uzochukwu Alajemba in safety vest planting a sapling at FUTO',
      },
      {
        src: '/media/rotaract-project-execution.jpg',
        caption: 'Rotaract Club of FUTO — Community Project Execution',
        alt: 'Rotaract Club of FUTO members holding the Project Execution banner',
      },
    ],
    pedestalPosition: [14.15, 0, 0.2],
    accent: 'emerald',
  },
  {
    id: 'futo-blockchain-club',
    wing: 'leadership',
    title: 'FUTO Blockchain Club',
    subtitle: 'Campus Web3 Community',
    role: 'Lead & Co-Founder',
    period: 'Nov 2025',
    badge: '400+ Students',
    summary:
      'Lead & Co-Founder (launched Nov 2025, 400+ active students).',
    details: [],
    tags: ['Blockchain Club', 'FUTO', 'Web3 Community'],
    pedestalPosition: [12.4, 0, 6.4],
    accent: 'gold',
  },
  {
    id: 'se-zonal-chairman',
    wing: 'leadership',
    title: 'South East Zonal Chairman',
    subtitle: 'Tertiary Institutions PROs',
    role: 'Zonal Chairman',
    period: '2025',
    badge: '2025',
    summary:
      'South East Zonal Chairman: Tertiary Institutions PROs (2025).',
    details: [],
    tags: ['South East', 'PROs', 'Regional Leadership'],
    pedestalPosition: [11.2, 0, -2.0],
    accent: 'gold',
  },
  {
    id: 'se-blockchain-speaker',
    wing: 'leadership',
    title: 'South East Blockchain & Games Week',
    subtitle: 'Conference Speaker',
    role: 'Speaker',
    period: 'Sept 2026',
    badge: 'Speaker',
    summary:
      'Speaker: South East Blockchain & Games Week (Sept 2026).',
    details: [],
    tags: ['Speaker', 'Blockchain', 'Games Week'],
    pedestalPosition: [11.2, 0, 2.2],
    accent: 'porphyry',
  },

  // ── 4. MEDIA & WRITING (WEST WING) ────────────────────────────────────────
  {
    id: 'hot-fm-owerri',
    wing: 'media',
    title: 'Hot 99.5 FM Owerri',
    subtitle: 'Sports Media Broadcaster & Analyst',
    role: 'Paul The Pundit',
    badge: 'Broadcast Radio',
    summary:
      'Sports media broadcaster & analyst as Paul The Pundit.',
    details: [],
    tags: ['Radio', 'Hot 99.5 FM', 'Sports Analysis', 'Paul The Pundit'],
    links: [
      {
        label: 'Watch / Follow on Facebook',
        url: 'https://www.facebook.com/share/1HD1Bd9GsK/',
      },
    ],
    pedestalPosition: [-13.6, 0, -4.0],
    accent: 'porphyry',
  },
  {
    id: 'fssj-journalism',
    wing: 'media',
    title: 'FUTO Society of Students Journalists (FSSJ / NUJ)',
    subtitle: 'Coordinator & Assistant Secretary General',
    role: 'Coordinator & Asst. Secretary General',
    period: '2022–2025',
    badge: 'Award of Service',
    summary:
      'Coordinator & Assistant Secretary General (2022–2025).',
    details: [
      'Award of Service dated 13 Dec 2026, signed by President Journ. Comr. Onyeche Ihechukwu C. & Coordinator Journ. Comr. Kalagbor David C.',
    ],
    tags: ['Journalism', 'NUJ', 'FSSJ', 'Editorial'],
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
    badge: 'Punch News',
    summary:
      'Founder of The Odyssey & AKUKO ALUTA; Co-Host of Rebuild FUTO Roads Journalism Week (Punch News).',
    details: [],
    tags: ['The Odyssey', 'AKUKO ALUTA', 'Punch News', 'Advocacy'],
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
    role: 'Writer & Essayist',
    badge: 'Writing',
    summary:
      'Long-form essays and commentary on software, Web3, leadership, and sports at substack.com/@paulthepundit.',
    details: [],
    tags: ['Substack', 'Essays', 'Writing'],
    links: [
      { label: 'Read on Substack', url: 'https://substack.com/@paulthepundit' },
    ],
    pedestalPosition: [-11.0, 0, 0.2],
    accent: 'sapphire',
  },

  // ── 5. ACHIEVEMENTS (SOUTH WING) ──────────────────────────────────────────
  {
    id: 'informatics-olympiad',
    wing: 'achievements',
    title: '2019/2020 Nigerian Olympiad in Informatics',
    subtitle: 'Imo State',
    role: 'Imo State Gold Medallist',
    period: '2019/2020',
    badge: 'Gold Medal',
    summary:
      'Imo State Gold Medallist.',
    details: [],
    tags: ['Gold Medal', 'Informatics', 'Olympiad', 'Imo State'],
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
    role: 'State Qualifier',
    period: '2017/2018',
    badge: 'State Qualifier',
    summary:
      'Abia State Qualifier in the 2017/18 Nigeria Spelling Bee.',
    details: [],
    tags: ['Spelling Bee', 'Abia State', 'Origins'],
    links: [
      {
        label: 'Verify Result',
        url: 'https://www.nigeriaspellingbee.com/abia-18/',
      },
    ],
    image: '/media/cert-spelling-bee.jpg',
    imageCaption: 'Nigeria Spelling Bee 17/18 Season Abia State Qualifier Certificate',
    gallery: [
      {
        src: '/media/spelling-bee-stage.jpg',
        caption: 'On stage at the Nigeria Spelling Bee State Qualifier',
        alt: 'Young Paul holding microphone at Nigeria Spelling Bee',
      },
    ],
    pedestalPosition: [-1.5, 0, 15.2],
    accent: 'porphyry',
  },
  {
    id: 'athletics-mind-sports',
    wing: 'achievements',
    title: 'FUTO Athletics & Mind Sports',
    subtitle: '6x SUG Olympian · 7x Games Medallist',
    role: 'Competitor',
    badge: 'Multi-Sport',
    summary:
      "6x SUG Olympian, 7x Anglican Chapel Games Medallist, 3x Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean's Cup & HOD's Cup Runner-Up), Table Tennis, Sprinting.",
    details: [],
    tags: ['Olympian', 'Scrabble', 'Chess', 'Football', 'Table Tennis', 'Sprinting'],
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'Paul wearing his athletic & academic medals with B.Tech scroll',
    pedestalPosition: [1.6, 0, 15.2],
    accent: 'gold',
  },
  {
    id: 'education-honours',
    wing: 'achievements',
    title: 'Education',
    subtitle: 'B.Tech Software Engineering, FUTO',
    role: 'Kaizen Class of 2026',
    period: '2020–2026',
    badge: '2nd Class Upper',
    summary:
      'B.Tech Software Engineering, FUTO (Kaizen Class of 2026, Second Class Honours, Upper Division). High School: Sports Prefect, Alvana (2020/2021).',
    details: [],
    tags: ['FUTO', 'Software Engineering', 'Kaizen 2026', 'Alvana'],
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'Graduate — Class of 2026, B.Tech Software Engineering',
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

/** Fallback visitor signatures shown when D1 /api/guestbook isn't bound locally */
export const FALLBACK_GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    id: 'seed-1',
    name: 'Paul The Pundit',
    message: 'Welcome to the Digital Hagia Sophia. Leave your mark on the wall.',
    created_at: '2026-12-22T00:00:00Z',
  },
  {
    id: 'seed-2',
    name: 'FUTO Blockchain Club',
    message: 'From Owerri to the world — proud of the legacy.',
    created_at: '2026-12-21T18:30:00Z',
  },
  {
    id: 'seed-3',
    name: 'Graben Labs Team',
    message: "Building infrastructure for Africa's digital economy.",
    created_at: '2026-12-21T14:15:00Z',
  },
];
