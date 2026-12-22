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
  subtitle: 'Paul The Pundit · Software Engineer · Web3 Builder · Community Leader',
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
    'Own your actions because any legacy that isn’t tied to a name is bound to die.',
    'Accepting failure as inevitable, not desirable, is what truly redefines success.',
  ],
};

export const WINGS: WingMeta[] = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    roomTitle: 'Center Dome — Welcome',
    compass: 'Center',
    description:
      'A living digital Hagia Sophia uniting software engineering, Web3 systems, civic leadership, broadcast media, and achievement.',
    cameraPosition: [0, 3.8, 13.6],
    cameraTarget: [0, 2.75, -1.6],
    mapPos: [50, 50],
  },
  {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    roomTitle: 'North Wing — Blockchain, Software & Research',
    compass: 'North',
    description:
      'Protocols, full-stack products, autonomous agent systems, academic research, and the Tech Stack Mosaic Wall.',
    cameraPosition: [0, 3.1, -5.2],
    cameraTarget: [0, 2.0, -16.8],
    mapPos: [50, 16],
  },
  {
    id: 'leadership',
    label: 'Leadership',
    shortLabel: 'Leadership',
    roomTitle: 'East Wing — Governance & Community Service',
    compass: 'East',
    description:
      'Executive governance, student parliament, Boys’ Brigade service, Rotaract community execution, and Web3 campus ecosystems.',
    cameraPosition: [5.4, 3.0, 0.5],
    cameraTarget: [15.5, 2.0, 0],
    mapPos: [84, 50],
  },
  {
    id: 'media',
    label: 'Media & Writing',
    shortLabel: 'Media',
    roomTitle: 'West Wing — Broadcast & Journalism',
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
    roomTitle: 'South Wing — Awards, Sports & Origins',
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
    roomTitle: 'South-East Alcove — Sign the Visitor Wall',
    compass: 'SE',
    description:
      'Leave a permanent etched plaque on the Basilica Visitor Wall. Protected by one-IP verification via Cloudflare D1.',
    cameraPosition: [5.8, 3.0, 5.8],
    cameraTarget: [13.2, 2.4, 12.2],
    mapPos: [78, 76],
  },
  {
    id: 'contact',
    label: 'Contact',
    shortLabel: 'Contact',
    roomTitle: 'Exit Altar — Direct Links',
    compass: 'SW',
    description:
      'Connect directly for engineering roles, Web3 architecture, research collaborations, speaking, or sports media.',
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
    id: 'injective-contributor',
    wing: 'projects',
    title: 'Injective Ambassador & MyQuantAI',
    subtitle: 'Ecosystem Contributor & iBUILD Hackathon Winner',
    role: 'Regional Community Lead · Winner, iBUILD',
    period: 'Oct 2023–Jan 2025',
    badge: 'Hackathon Winner',
    summary:
      'Regional Community Lead for Injective Nigeria (Oct 2023–Jan 2025) and Winner of the Injective iBUILD Launch Hackathon with MyQuantAI.',
    details: [
      'Built MyQuantAI — an automated agentic onchain perpetual trader combining x402 technology and meme prediction markets.',
      'Publicly praised by Injective CEO Eric Chen (@ericinjective): “Love the concept!”',
      'Scaled Injective’s regional developer and community presence across Nigeria.',
    ],
    tags: ['Injective', 'iBUILD', 'AI Agents', 'x402', 'Community Lead'],
    links: [
      {
        label: 'View Announcement on X',
        url: 'https://x.com/realpauldpundit/status/1986655416516800616',
      },
    ],
    image: '/media/ibuild-proof.webp',
    imageCaption: 'Injective CEO Eric Chen (@ericinjective) reacting to MyQuantAI: “Love the concept!”',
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
    details: [
      'USDC/SOL collateral on Solana devnet with MagicBlock ephemeral rollups.',
      'Not SocialFi; no planned native token.',
    ],
    tags: ['Solana', 'Rust', 'Anchor', 'MagicBlock', 'USDC'],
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
      'Tokenized equity application on Solana integrating Jupiter liquidity routing and custom asset baskets.',
    details: [
      'Integrated Jupiter liquidity routing for seamless swaps into tokenized equity exposure.',
      'Designed custom asset basket creation and clean portfolio tracking flows.',
    ],
    tags: ['Solana', 'Jupiter', 'TypeScript', 'Asset Baskets'],
    links: [{ label: 'Open Percorium', url: 'https://percorium.vercel.app' }],
    wireframeSrc: '/media/percorium-mark.svg',
    pedestalPosition: [0, 0, -15.6],
    accent: 'porphyry',
  },
  {
    id: 'graben-labs',
    wing: 'projects',
    title: 'Graben Labs',
    subtitle: 'AI & Blockchain R&D Lab',
    role: 'Founder & Lead Researcher',
    badge: 'Venture Studio',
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
    pedestalPosition: [3.2, 0, -15.0],
    accent: 'gold',
  },
  {
    id: 'sabitax',
    wing: 'projects',
    title: 'Sabitax',
    subtitle: 'Nigerian Tax Tool',
    role: 'Founder & Product Developer',
    badge: 'AI + FinTech',
    summary:
      'Nigerian tax tool combining ML classification models, backend APIs, and a conversational chat UI.',
    details: [
      'Applies machine learning classification to streamline Nigerian tax categorization and compliance.',
      'End-to-end backend API architecture, relational database schema, and interactive chat interface.',
    ],
    tags: ['Python', 'ML Classification', 'Backend APIs', 'Chat UI'],
    links: [{ label: 'Visit Sabitax', url: 'https://sabitax.vercel.app' }],
    wireframeSrc: '/media/sabitax-mark.svg',
    pedestalPosition: [6.4, 0, -13.6],
    accent: 'emerald',
  },
  {
    id: 'academic-thesis',
    wing: 'projects',
    title: 'Academic Thesis (FUTO)',
    subtitle: 'Leveraged Perpetual Exchange for Prediction Markets',
    role: 'Lead Author & Researcher',
    badge: 'Under Peer Review',
    summary:
      'Leveraged Perpetual Exchange for Decentralized Prediction Markets — supervised by Engr. Dr. A. I. Erike with project partner Alugbue Obinna Kennedy.',
    details: [
      'Status: Unpublished / Manuscript under peer review.',
      'Explores permissible fund adjustment strategies for solvent leveraged prediction-market perpetuals.',
    ],
    tags: ['Thesis', 'DeFi Research', 'Prediction Markets', 'Peer Review'],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'FUTO Class of 2026 — “Triumph: 5 Years of Trials”',
    pedestalPosition: [-3.8, 0, -11.0],
    accent: 'porphyry',
  },
  {
    id: 'collegexyz-research',
    wing: 'projects',
    title: 'CollegeXYZ Research Competition',
    subtitle: '2026 Global 2nd Runner-Up · Aave vs. Morpho',
    role: 'Global 3rd Place Winner',
    period: '2026',
    badge: '3rd Place Global',
    summary:
      'Placed Global 2nd Runner-Up / 3rd Place in the 2026 CollegeXYZ Research Competition comparing Aave vs. Morpho.',
    details: [
      'Evaluated lending architecture, capital efficiency, risk isolation, and market mechanics across Aave and Morpho.',
    ],
    tags: ['DeFi Research', 'Aave', 'Morpho', 'Global Award'],
    links: [
      {
        label: 'View CollegeXYZ Post',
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
    role: 'Executive Officer',
    period: 'Jan–Oct 2025',
    badge: '+450% Growth',
    summary:
      'Grew official SUG social media by 450% to 8,000+ followers, launched the Digital Governance Initiative, and co-organized the SUG x MTN Campus Invasion Tour (Aug 2025).',
    details: [
      'Served concurrently as South East Zonal Chairman, Tertiary Institutions PROs (2025).',
      'Led digital rebranding, campus communications, and online civic transparency initiatives.',
    ],
    tags: ['Civic Leadership', 'Digital Governance', 'PR Strategy', 'FUTO SUG'],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'Oath of Office, trophies, sash & graduation portrait',
    pedestalPosition: [13.2, 0, -4.6],
    accent: 'gold',
  },
  {
    id: 'sug-src-25',
    wing: 'leadership',
    title: '25th FUTO SUG Assembly (SRC)',
    subtitle: 'Elected Representative · Software Engineering',
    role: 'MSRC, Committee Chair & Secretary',
    period: '2024',
    badge: 'Certified Service',
    summary:
      'Elected representative for Software Engineering; Chairman of Media & Publicity; Secretary of SICT Parliamentary Council.',
    details: [
      'Certificate of Service awarded 21 Dec 2024.',
      'Advocated for transparent representation, parliamentary digitization, and student welfare.',
    ],
    tags: ['Parliament', 'SRC', 'Media & Publicity', 'SICT'],
    image: '/media/cert-src-2024.jpg',
    imageCaption: 'SRC 25th Assembly Certificate of Service (21 Dec 2024)',
    pedestalPosition: [14.8, 0, -1.5],
    accent: 'porphyry',
  },
  {
    id: 'boys-brigade',
    wing: 'leadership',
    title: 'Boys’ Brigade Nigeria',
    subtitle: 'Officer (Lieutenant) · 2nd Owerri Central Company',
    role: 'Lieutenant & SSO’s Medal Recipient',
    period: '2022–Present',
    badge: 'Lieutenant',
    summary:
      'Officer holding the rank of Lieutenant in the 2nd Owerri Central Company; Best Participant (SSO’s Medal Recipient) at Imo State Council SITC (6–11 Sept 2022).',
    details: [
      'Recognized for exemplary discipline, youth mentorship, and community service.',
      'Best Participant at the Imo State Council State Integrated Leadership Training Course (SITC 2022).',
    ],
    tags: ['Boys’ Brigade', 'Lieutenant', 'SSO’s Medal', 'Community Service'],
    links: [
      {
        label: 'View Post on Facebook',
        url: 'https://www.facebook.com/share/p/1HLCSHEW3h/',
      },
    ],
    pedestalPosition: [14.8, 0, 1.7],
    accent: 'sapphire',
  },
  {
    id: 'rotaract-futo',
    wing: 'leadership',
    title: 'Rotaract Club of FUTO',
    subtitle: 'District 9142 Nigeria · Community Service',
    role: 'Active Member & Project Volunteer',
    badge: 'District 9142',
    summary:
      'Hands-on community service across FUTO — including the FUTO Tree Planting Exercise and collaborative campus project execution.',
    details: [
      'Participated in the FUTO Tree Planting Exercise promoting campus sustainability.',
      'Supported community project execution and student-led humanitarian outreach.',
    ],
    tags: ['Rotaract', 'District 9142', 'Tree Planting', 'CSR'],
    image: '/media/cert-rotaract.jpg',
    imageCaption: 'Rotaract Club of FUTO Certificate of Membership',
    gallery: [
      {
        src: '/media/rotaract-tree-planting.jpg',
        caption: 'Paul participating in the FUTO Tree Planting Exercise',
        alt: 'Paul Uzochukwu Alajemba in safety vest planting a sapling at FUTO',
      },
      {
        src: '/media/rotaract-project-execution.jpg',
        caption: 'Rotaract Club of FUTO — Project Execution Team',
        alt: 'Rotaract Club of FUTO members holding the Project Execution banner',
      },
    ],
    pedestalPosition: [13.2, 0, 4.8],
    accent: 'emerald',
  },
  {
    id: 'futo-blockchain-club',
    wing: 'leadership',
    title: 'FUTO Blockchain Club & Speaking',
    subtitle: 'Lead & Co-Founder · 400+ Active Students',
    role: 'Co-Founder & Conference Speaker',
    period: 'Nov 2025–Sept 2026',
    badge: '400+ Members',
    summary:
      'Launched FUTO Blockchain Club in Nov 2025 (400+ active students) and spoke at South East Blockchain & Games Week (Sept 2026).',
    details: [
      'Mentored student builders into Solana, Injective, and Web3 research ecosystems.',
      'Featured speaker at South East Blockchain & Games Week (Sept 2026).',
    ],
    tags: ['Blockchain Club', 'Speaker', 'South East Nigeria', 'Mentorship'],
    pedestalPosition: [10.8, 0, 0.2],
    accent: 'gold',
  },

  // ── 4. MEDIA & WRITING (WEST WING) ────────────────────────────────────────
  {
    id: 'hot-fm-owerri',
    wing: 'media',
    title: 'Hot 99.5 FM Owerri',
    subtitle: 'Sports Media Broadcaster & Analyst',
    role: 'On-Air Broadcaster — Paul The Pundit',
    badge: 'Broadcast Radio',
    summary:
      'Sports media broadcaster and tactical analyst on Hot 99.5 FM Owerri under the flagship name Paul The Pundit.',
    details: [
      'Brings sharp matchday analysis, storytelling, and audience engagement to regional radio.',
    ],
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
    title: 'FUTO Society of Students Journalists',
    subtitle: 'FSSJ / NUJ Campus Chapter (2022–2025)',
    role: 'Coordinator & Asst. Secretary General',
    period: '2022–2025',
    badge: 'Award of Service',
    summary:
      'Coordinated campus journalism operations, editorial reviews, and student press initiatives across FUTO.',
    details: [
      'Awarded FSSJ / NUJ Award of Service (13 Dec 2026).',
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
    badge: 'National Press',
    summary:
      'Founder of The Odyssey & AKUKO ALUTA; co-hosted Rebuild FUTO Roads Journalism Week covered by Punch News.',
    details: [
      'Directed flagship student newspapers documenting campus affairs and advocacy.',
      'Investigative spotlight picked up nationally by Punch News.',
    ],
    tags: ['The Odyssey', 'AKUKO ALUTA', 'Punch News', 'Advocacy'],
    links: [
      {
        label: 'Read Punch News Coverage',
        url: 'https://punchng.com/futo-students-cry-out-over-dilapidated-access-roads-insecurity/?amp',
      },
    ],
    pedestalPosition: [-14.6, 0, 3.0],
    accent: 'porphyry',
  },
  {
    id: 'substack-writing',
    wing: 'media',
    title: 'Substack Essays',
    subtitle: '@paulthepundit',
    role: 'Author & Essayist',
    badge: 'Read Writing',
    summary:
      'Long-form essays covering software engineering, Web3 capital markets, leadership, football, and personal legacy.',
    details: [
      'Published directly at substack.com/@paulthepundit.',
    ],
    tags: ['Substack', 'Essays', 'Commentary'],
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
    title: 'Nigerian Olympiad in Informatics',
    subtitle: '2019/2020 First Round · Imo State',
    role: 'Gold Medallist',
    period: '2019/2020',
    badge: 'State Gold',
    summary:
      'Imo State Gold Medallist in the 2019/2020 Nigerian Olympiad in Informatics.',
    details: [
      'Verified official results record available online.',
    ],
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
    title: 'Nigeria Spelling Bee (17/18 Season)',
    subtitle: 'Abia State Qualifier',
    role: 'State Qualifier',
    period: '2017/2018',
    badge: 'Verified Origin',
    summary:
      'Abia State Qualifier in the 2017/18 Nigeria Spelling Bee — an early national stage milestone.',
    details: [
      'Certificate of Participation awarded to Uzochukwu Alajemba.',
    ],
    tags: ['Spelling Bee', 'Abia State', 'Origins'],
    links: [
      {
        label: 'Verify on Nigeria Spelling Bee',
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
    subtitle: '6× Olympian · 7× Games Medallist · Scrabble & Chess',
    role: 'Multi-Sport Competitor',
    badge: 'Champion Record',
    summary:
      '6× SUG Olympian, 7× Anglican Chapel Games Medallist, 3× Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean’s Cup & HOD’s Cup Runner-Up), Table Tennis, and Sprinting.',
    details: [
      'Chess.com handle: Ruthlessprof.',
      'Consistent podium finisher across track, football, table tennis, and competitive Scrabble.',
    ],
    tags: ['Olympian', 'Scrabble', 'Chess', 'Football', 'Sprinting'],
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'Paul wearing his athletic & academic medals with B.Tech scroll',
    pedestalPosition: [1.6, 0, 15.2],
    accent: 'gold',
  },
  {
    id: 'education-honours',
    wing: 'achievements',
    title: 'Education & Academic Honours',
    subtitle: 'B.Tech Software Engineering · FUTO',
    role: 'Second Class Upper · Class of 2026',
    period: '2020–2026',
    badge: 'Kaizen 2026',
    summary:
      'B.Tech Software Engineering, Federal University of Technology, Owerri (Kaizen Class of 2026, Second Class Upper). High School: Sports Prefect, Alvana (2020/2021).',
    details: [
      'Graduated Second Class Honours, Upper Division in Software Engineering.',
      'Previously Sports Prefect at Alvana Model Secondary School (2020/2021).',
    ],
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
    label: 'Direct Email',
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
    label: 'X (Twitter)',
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
    message: 'Shipping Internet Capital Markets & autonomous systems.',
    created_at: '2026-12-21T14:15:00Z',
  },
];
