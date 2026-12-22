export type SectionId =
  | 'home'
  | 'projects'
  | 'leadership'
  | 'media'
  | 'achievements'
  | 'guestbook'
  | 'contact';

export interface MediaAsset {
  src: string;
  caption: string;
  alt: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  description: string;
  period?: string;
  featured?: boolean;
  verified?: boolean;
  meta?: string[];
  link?: ProjectLink;
  image?: string;
  imageCaption?: string;
  /** Optional SVG/logo passed into lightweight WireframeObject inside the drawer */
  wireframeSrc?: string;
}

export interface EntryItem {
  id: string;
  title: string;
  role: string;
  period?: string;
  description: string;
  link?: ProjectLink;
  image?: string;
  imageCaption?: string;
  gallery?: MediaAsset[];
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

export const NAV_ITEMS: { id: SectionId; label: string; shortLabel: string }[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home' },
  { id: 'projects', label: 'Projects', shortLabel: 'Projects' },
  { id: 'leadership', label: 'Leadership', shortLabel: 'Leadership' },
  { id: 'media', label: 'Media & Writing', shortLabel: 'Media' },
  { id: 'achievements', label: 'Achievements', shortLabel: 'Awards' },
  { id: 'guestbook', label: 'Guestbook', shortLabel: 'Guestbook' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' },
];

export const IDENTITY = {
  fullName: 'Paul Uzochukwu Alajemba',
  brand: 'Paul The Pundit',
  monogram: 'PA',
  subtitle: 'Software Engineer · Web3 Builder · Community Leader · Researcher',
  location: 'Owerri, Imo State, Nigeria',
  email: 'paulthepundit@gmail.com',
  portrait: '/media/paul-portrait.webp',
  quotes: [
    "Own your actions because any legacy that isn't tied to a name is bound to die.",
    'Accepting failure as inevitable, not desirable, is what truly redefines success.',
  ],
  metrics: [
    { value: 450, suffix: '%', label: 'SUG Social Growth' },
    { value: 400, suffix: '+', label: 'Club Members' },
    { value: 6, suffix: 'x', label: 'SUG Olympian' },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'graben-labs',
    title: 'Graben Labs',
    role: 'Founder, Lead & Venture Architect',
    description:
      "AI & Blockchain R&D Lab building Internet Capital Markets, public goods, and infrastructure for Africa's digital economy",
    featured: true,
    verified: true,
    link: { label: 'View on LinkedIn', url: 'https://www.linkedin.com/company/grabenlabs' },
    image: '/media/graben-labs-logo.jpg',
    imageCaption: 'Graben Labs Emblem',
    wireframeSrc: '/media/graben-labs-logo.jpg',
  },
  {
    id: 'moxie-markets',
    title: 'Moxie Markets',
    role: 'Founder & Lead Product Architect',
    description:
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC. Built with Rust & Anchor.',
    featured: true,
    verified: true,
    link: { label: 'Visit Live App', url: 'https://moxie.markets' },
    wireframeSrc: '/media/moxie-mark.svg',
  },
  {
    id: 'percorium',
    title: 'Percorium',
    role: 'Lead Developer',
    description:
      'Tokenized equity app on Solana integrating Jupiter liquidity routing and asset baskets.',
    featured: true,
    link: { label: 'Visit Live App', url: 'https://percorium.vercel.app' },
    wireframeSrc: '/media/percorium-mark.svg',
  },
  {
    id: 'sabitax',
    title: 'Sabitax',
    role: 'Founder & Product Developer',
    description:
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    featured: true,
    link: { label: 'Visit Live App', url: 'https://sabitax.vercel.app' },
    wireframeSrc: '/media/sabitax-mark.svg',
  },
  {
    id: 'injective-ambassador',
    title: 'Injective Ambassador & Ecosystem Contributor',
    role: 'Regional Community Lead & iBUILD Winner',
    period: 'Oct 2023–Jan 2025',
    verified: true,
    description:
      'Regional Community Lead for Injective Nigeria (Oct 2023–Jan 2025) & Winner, Injective iBUILD Launch Hackathon (MyQuantAI).',
    link: {
      label: 'View on X',
      url: 'https://x.com/realpauldpundit/status/1986655416516800616',
    },
    image: '/media/ibuild-proof.webp',
    imageCaption: 'Injective CEO Eric Chen (@ericinjective) reacting to MyQuantAI',
  },
  {
    id: 'academic-thesis',
    title: 'Academic Thesis (FUTO)',
    role: 'Lead Author',
    period: 'Under peer review',
    description:
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy (Supervisor: Engr. Dr. A. I. Erike; partner: Alugbue Obinna Kennedy). Status: Unpublished / Manuscript under peer review.',
    image: '/media/paul-triumph.jpg',
    imageCaption: 'FUTO Class of 2026',
  },
  {
    id: 'collegexyz-research',
    title: 'CollegeXYZ Research Competition (2026)',
    role: 'Global 2nd Runner-Up / 3rd Place',
    period: 'April 2026',
    verified: true,
    description: 'Global 2nd Runner-Up / 3rd Place (Aave vs. Morpho bounty, April 2026).',
    link: {
      label: 'View on X',
      url: 'https://x.com/college_xyz/status/2069852417618014294',
    },
  },
];

export const TECH_STACK = {
  languages: [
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
  tools: [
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
};

export const LEADERSHIP: EntryItem[] = [
  {
    id: 'sug-exec-26',
    title: '26th FUTO SUG Executive Council',
    role: 'PRO & Director of Information',
    period: 'Jan–Oct 2025',
    description:
      'Rebranded & grew socials 450% (8,000+ followers), Digital Governance Initiative, website, co-organized SUG x MTN Campus Invasion Tour (Aug 2025).',
    image: '/media/paul-triumph.jpg',
    imageCaption: 'Oath of Office and graduation honors',
  },
  {
    id: 'sug-src-25',
    title: '25th FUTO SUG Assembly (SRC)',
    role: 'Elected Representative (Software Engineering)',
    period: '2024',
    description:
      'Chairman, Media & Publicity Committee; Secretary, SICT Parliamentary Council.',
    image: '/media/cert-src-2024.jpg',
    imageCaption: 'SRC 25th Assembly Certificate of Service (21 Dec 2024)',
  },
  {
    id: 'boys-brigade',
    title: "Boys' Brigade Nigeria (Officer & Community Service)",
    role: 'Officer, Rank: Lieutenant · 2nd Owerri Central Company',
    period: '6–11 Sept 2022',
    description:
      "Best Participant (SSO's Medal Recipient), Imo State Council SITC (6–11 Sept 2022, Holy Trinity Anglican Church, Oru, Ahiara Mbaise).",
    link: {
      label: 'View on Facebook',
      url: 'https://www.facebook.com/share/p/1HLCSHEW3h/',
    },
  },
  {
    id: 'rotaract-futo',
    title: 'Rotaract Club of FUTO (Community Service)',
    role: 'District 9142 Nigeria',
    description:
      'Participated in the FUTO Tree Planting Exercise and community project execution.',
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
  },
  {
    id: 'futo-blockchain-club',
    title: 'FUTO Blockchain Club',
    role: 'Lead & Co-Founder',
    period: 'Nov 2025',
    description: 'Launched Nov 2025, 400+ active students.',
  },
  {
    id: 'se-zonal-chair',
    title: 'South East Zonal Chairman',
    role: 'Tertiary Institutions PROs',
    period: '2025',
    description: 'South East Zonal Chairman: Tertiary Institutions PROs (2025).',
  },
  {
    id: 'se-blockchain-speaker',
    title: 'South East Blockchain & Games Week',
    role: 'Speaker',
    period: 'Sept 2026',
    description: 'Speaker: South East Blockchain & Games Week (Sept 2026).',
  },
];

export const MEDIA_AND_WRITING: EntryItem[] = [
  {
    id: 'hot-fm',
    title: 'Hot 99.5 FM Owerri',
    role: 'Sports media analyst & contributor as Paul The Pundit',
    description: 'Sports media analyst & contributor as Paul The Pundit.',
    link: {
      label: 'Watch on Facebook',
      url: 'https://www.facebook.com/share/1HD1Bd9GsK/',
    },
  },
  {
    id: 'fssj',
    title: 'FUTO Society of Students Journalists (FSSJ / NUJ)',
    role: 'Coordinator & Assistant Secretary General',
    period: '2022–2025',
    description: 'Coordinator & Assistant Secretary General (2022–2025).',
    image: '/media/cert-fssj-2026.jpg',
    imageCaption: 'FSSJ / NUJ Award of Service (13 Dec 2026)',
  },
  {
    id: 'publications-press',
    title: 'Publications & Press',
    role: 'Founder & Co-Host',
    description:
      'Founder of The Odyssey & AKUKO ALUTA; Co-Host of Rebuild FUTO Roads Journalism Week (Punch News).',
    link: {
      label: 'Read Punch News',
      url: 'https://punchng.com/futo-students-cry-out-over-dilapidated-access-roads-insecurity/?amp',
    },
  },
  {
    id: 'substack',
    title: 'Substack',
    role: '@paulthepundit',
    description: 'Essays, dispatches, and commentary on software, Web3, leadership, and sports.',
    link: {
      label: 'Read on Substack',
      url: 'https://substack.com/@paulthepundit',
    },
  },
];

export const ACHIEVEMENTS: EntryItem[] = [
  {
    id: 'informatics-olympiad',
    title: '2019/2020 Nigerian Olympiad in Informatics',
    role: 'Imo State Gold Medallist',
    period: '2019/2020',
    description: 'Imo State Gold Medallist.',
    link: {
      label: 'View Official Result',
      url: 'https://www.scribd.com/document/587971279/2019-2020-First-Round-Olympiad-Result',
    },
  },
  {
    id: 'spelling-bee',
    title: '2017/18 Nigeria Spelling Bee (Abia State Qualifier)',
    role: 'Abia State Qualifier',
    period: '2017/2018',
    description: 'Abia State Qualifier in the 2017/18 Nigeria Spelling Bee.',
    link: {
      label: 'Verify Result',
      url: 'https://www.nigeriaspellingbee.com/abia-18/',
    },
    image: '/media/cert-spelling-bee.jpg',
    imageCaption: 'Nigeria Spelling Bee 17/18 Season Certificate',
    gallery: [
      {
        src: '/media/spelling-bee-stage.jpg',
        caption: 'On stage at the Nigeria Spelling Bee',
        alt: 'Young Paul holding microphone at Nigeria Spelling Bee',
      },
    ],
  },
  {
    id: 'athletics-mind-sports',
    title: 'FUTO Athletics & Mind Sports',
    role: '6x SUG Olympian · 7x Anglican Chapel Games Medallist',
    description:
      "6x SUG Olympian, 7x Anglican Chapel Games Medallist, 3x Scrabble Medallist (TRIBE Games), Chess.com (Ruthlessprof), Football (Dean's Cup & HOD's Cup Runner-Up), Table Tennis, Sprinting.",
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'Academic & athletic medals — Class of 2026',
  },
  {
    id: 'education',
    title: 'Education',
    role: 'B.Tech Software Engineering, FUTO',
    period: 'Kaizen Class of 2026',
    description:
      'B.Tech Software Engineering, FUTO (Kaizen Class of 2026, Second Class Honours, Upper Division). High School: Sports Prefect, Alvana (2020/2021).',
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'B.Tech Software Engineering — Second Class Honours, Upper Division',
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
  {
    id: 'seed-2',
    name: 'FUTO Blockchain Club',
    message: 'From Owerri to the world.',
    created_at: '2026-12-21T18:30:00Z',
  },
  {
    id: 'seed-3',
    name: 'Graben Labs Team',
    message: "Building infrastructure for Africa's digital economy.",
    created_at: '2026-12-21T14:15:00Z',
  },
];
