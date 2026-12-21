export type WingId =
  | 'nave'
  | 'ventures'
  | 'governance'
  | 'media'
  | 'arena'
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
  wing: Exclude<WingId, 'nave' | 'contact'>;
  title: string;
  subtitle: string;
  role: string;
  period?: string;
  badge?: string;
  summary: string;
  details: string[];
  tags: string[];
  links?: ExhibitLink[];
  /** Primary optional image (renders lazily in 2D drawer & lightbox) */
  image?: string;
  imageCaption?: string;
  /** Additional optional gallery items */
  gallery?: ExhibitMedia[];
  /** Optional YouTube/embed URL opened strictly on demand */
  videoUrl?: string;
  /** World-space pedestal offset relative to its wing group */
  pedestalPosition: [number, number, number];
  /** Accent tint for the pedestal emblem */
  accent?: 'gold' | 'terracotta' | 'emerald' | 'sapphire';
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
  kind: 'email' | 'github' | 'x' | 'linkedin' | 'instagram' | 'facebook' | 'substack' | 'chess';
}

export interface WingMeta {
  id: WingId;
  label: string;
  shortLabel: string;
  architecturalTitle: string;
  compass: string;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export const IDENTITY = {
  fullName: 'Paul Uzochukwu Alajemba',
  aliases: ['Aluta Pundit', 'Paul The Pundit'],
  monogram: 'PA',
  subtitle: 'Software Engineer · Blockchain Researcher · Civic Leader · Paul The Pundit',
  location: 'Owerri, Nigeria',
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
      caption: 'Executive Portrait — Software Engineer & Civic Leader',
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
    id: 'nave',
    label: 'Central Nave',
    shortLabel: 'Nave',
    architecturalTitle: 'The Central Nave & Dome',
    compass: 'Center',
    description:
      'Soaring beneath the golden clerestory dome, where engineering, governance, journalism, and sport converge.',
    cameraPosition: [0, 3.6, 13.8],
    cameraTarget: [0, 2.55, 0],
  },
  {
    id: 'ventures',
    label: 'Ventures & Protocol',
    shortLabel: 'Ventures',
    architecturalTitle: 'North Apse — Web3 & Engineering',
    compass: 'North',
    description:
      'Gold-rimmed alcoves housing Internet Capital Markets, Solana protocols, AI research, and the Tech Stack Mosaic Wall.',
    cameraPosition: [0, 3.1, -4.8],
    cameraTarget: [0, 2.1, -16.5],
  },
  {
    id: 'governance',
    label: 'Senate & Governance',
    shortLabel: 'Governance',
    architecturalTitle: 'East Rotunda — Civic Leadership',
    compass: 'East',
    description:
      'Classical stone plinths and brass plaques chronicling student parliament, executive reform, and community building.',
    cameraPosition: [5.4, 3.0, 1.4],
    cameraTarget: [15.5, 2.0, 0],
  },
  {
    id: 'media',
    label: 'Scriptorium & Press',
    shortLabel: 'Media',
    architecturalTitle: 'West Gallery — Media & Journalism',
    compass: 'West',
    description:
      'An arched library alcove dedicated to broadcast punditry, campus newspapers, podcasts, and investigative press.',
    cameraPosition: [-5.4, 3.0, 1.4],
    cameraTarget: [-15.5, 2.0, 0],
  },
  {
    id: 'arena',
    label: 'Arena & Origins',
    shortLabel: 'Arena',
    architecturalTitle: 'South-West Atrium — Sports, Games & Early Milestones',
    compass: 'SW',
    description:
      'Sculptural trophies, mind sports, academic origins, and two subtle club crest plaques honoring Manchester United FC & Heartland FC.',
    cameraPosition: [-4.6, 3.0, 6.2],
    cameraTarget: [-12.2, 1.85, 11.4],
  },
  {
    id: 'contact',
    label: 'Altar of Connection',
    shortLabel: 'Contact',
    architecturalTitle: 'South Apse — Contact & Socials',
    compass: 'South',
    description:
      'An illuminated marble altar bearing direct links to collaborate, connect, read, or challenge Ruthlessprof to a match.',
    cameraPosition: [5.2, 3.0, 5.8],
    cameraTarget: [12.0, 1.9, 10.6],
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
  // ── 1. VENTURE & PROTOCOL WING (NORTH APSE) ───────────────────────────────
  {
    id: 'graben-labs',
    wing: 'ventures',
    title: 'Graben Labs',
    subtitle: 'AI & Blockchain R&D Lab',
    role: 'Founder & Lead Researcher',
    badge: 'Flagship Venture',
    summary:
      'Building Internet Capital Markets, public goods, and foundational infrastructure for Africa’s digital economy.',
    details: [
      'Directs applied research at the intersection of decentralized finance, AI agents, and emerging-market capital formation.',
      'Designs open public goods and protocol tooling aimed at empowering African builders and institutional adoption.',
    ],
    tags: ['Web3 R&D', 'AI', 'Internet Capital Markets', 'Public Goods'],
    links: [
      { label: 'View on LinkedIn', url: 'https://www.linkedin.com/company/grabenlabs' },
    ],
    image: '/media/graben-labs-logo.jpg',
    imageCaption: 'Graben Labs Official Emblem',
    pedestalPosition: [-6.4, 0, -13.2],
    accent: 'gold',
  },
  {
    id: 'moxie-markets',
    wing: 'ventures',
    title: 'Moxie Markets',
    subtitle: 'Prediction Market Perps on Solana',
    role: 'Founder & Lead Product Architect',
    badge: 'Solana Devnet',
    summary:
      'Prediction market perps on Solana (devnet) — long/short real-world outcomes with USDC.',
    details: [
      'Architected a perpetual futures engine tailored to binary and real-world event outcomes with capital-efficient USDC collateral.',
      'Synthesizes continuous probability discovery with leveraged perp mechanics on Solana devnet.',
    ],
    tags: ['Solana', 'Rust', 'Anchor', 'USDC', 'Perpetuals'],
    links: [{ label: 'Launch Moxie Markets', url: 'https://moxie.markets' }],
    pedestalPosition: [-3.3, 0, -14.8],
    accent: 'gold',
  },
  {
    id: 'percorium',
    wing: 'ventures',
    title: 'Percorium',
    subtitle: 'Tokenized Equities on Solana',
    role: 'Lead Developer',
    badge: 'Solana DeFi',
    summary:
      'Tokenized equity app on Solana integrating Jupiter liquidity routing and custom indices.',
    details: [
      'Integrated Jupiter liquidity routing for seamless onchain swaps into tokenized equity exposure.',
      'Engineered custom index baskets and responsive frontend workflows in TypeScript and React.',
    ],
    tags: ['Solana', 'Jupiter', 'TypeScript', 'DeFi', 'Indices'],
    links: [{ label: 'Open Percorium', url: 'https://percorium.vercel.app' }],
    pedestalPosition: [0, 0, -15.5],
    accent: 'terracotta',
  },
  {
    id: 'sabitax',
    wing: 'ventures',
    title: 'Sabitax',
    subtitle: 'Nigerian Tax Intelligence Platform',
    role: 'Founder & Product Developer',
    badge: 'AI + FinTech',
    summary:
      'Nigerian tax tool combining ML classification models, backend APIs, database schemas, and chat interfaces.',
    details: [
      'Pairs machine-learning transaction classification with structured Nigerian tax rules and obligations.',
      'Delivers end-to-end backend APIs, relational database schemas, and an intuitive conversational chat interface.',
    ],
    tags: ['Python', 'ML Classification', 'TypeScript', 'APIs', 'PostgreSQL'],
    links: [{ label: 'Visit Sabitax', url: 'https://sabitax.vercel.app' }],
    pedestalPosition: [3.3, 0, -14.8],
    accent: 'emerald',
  },
  {
    id: 'myquantai',
    wing: 'ventures',
    title: 'MyQuantAI',
    subtitle: 'Injective iBUILD Launch Hackathon Winner',
    role: 'Creator & Winner',
    badge: 'Hackathon Winner',
    summary:
      'Winner of the Injective iBUILD Launch Hackathon — blending an automated agentic onchain perp trader with x402 tech and meme prediction markets.',
    details: [
      'Prompted and deployed using Injective’s iBUILD onchain tooling.',
      'Publicly praised by Injective CEO Eric Chen (@ericinjective): “Love the concept!”',
    ],
    tags: ['Injective', 'iBUILD', 'AI Agents', 'x402', 'Prediction Markets'],
    links: [
      {
        label: 'View Announcement on X',
        url: 'https://x.com/realpauldpundit/status/1986655416516800616',
      },
    ],
    image: '/media/ibuild-proof.webp',
    imageCaption: 'Injective CEO Eric Chen (@ericinjective) reacting to MyQuantAI: “Love the concept!”',
    pedestalPosition: [6.4, 0, -13.2],
    accent: 'gold',
  },
  {
    id: 'academic-thesis',
    wing: 'ventures',
    title: 'FUTO Academic Thesis',
    subtitle: 'Leveraged Perpetual Exchange for Prediction Markets',
    role: 'Lead Author & Researcher',
    badge: 'Under Peer Review',
    summary:
      'Design and Implementation of a Leveraged Perpetual Exchange for Decentralized Prediction Markets Using Permissible Fund Adjustment Strategy.',
    details: [
      'Supervised by Engr. Dr. A. I. Erike at Federal University of Technology, Owerri (FUTO).',
      'Project partner: Alugbue Obinna Kennedy.',
      'Status: Unpublished / Manuscript Under Peer Review — PDF coming soon.',
    ],
    tags: ['Thesis', 'DeFi Research', 'Prediction Markets', 'Peer Review'],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'FUTO Class of 2026 — “Triumph: 5 Years of Trials”',
    pedestalPosition: [-4.9, 0, -10.8],
    accent: 'terracotta',
  },
  {
    id: 'collegexyz-research',
    wing: 'ventures',
    title: 'CollegeXYZ Research Competition',
    subtitle: 'Aave vs. Morpho Bounty · April 2026',
    role: 'Global 2nd Runner-Up / 3rd Place',
    badge: '3rd Place Global',
    summary:
      'Awarded Global 2nd Runner-Up (3rd Place) in the 2026 CollegeXYZ Research Competition on the Aave vs. Morpho comparative protocol bounty.',
    details: [
      'Deep comparative analysis of lending architecture, capital efficiency, risk isolation, and market design between Aave and Morpho.',
      'Recognized internationally in April 2026.',
    ],
    tags: ['DeFi Research', 'Aave', 'Morpho', 'Global Award'],
    links: [
      {
        label: 'View CollegeXYZ Post',
        url: 'https://x.com/college_xyz/status/2069852417618014294',
      },
    ],
    pedestalPosition: [0, 0, -10.4],
    accent: 'sapphire',
  },
  {
    id: 'se-blockchain-speaker',
    wing: 'ventures',
    title: 'South East Blockchain & Games Week',
    subtitle: 'Featured Speaker · September 2026',
    role: 'Speaker',
    period: 'Sept 2026',
    badge: 'Keynote / Speaker',
    summary:
      'Addressed builders, students, and ecosystem leaders at South East Blockchain & Games Week in September 2026.',
    details: [
      'Shared insights on Web3 product architecture, campus ecosystem building, and African builder opportunities.',
    ],
    tags: ['Public Speaking', 'Blockchain', 'Gaming', 'South East Nigeria'],
    pedestalPosition: [4.9, 0, -10.8],
    accent: 'gold',
  },

  // ── 2. SENATE & GOVERNANCE ROTUNDA (EAST WING) ────────────────────────────
  {
    id: 'sug-executive-26',
    wing: 'governance',
    title: '26th FUTO SUG Executive Council',
    subtitle: 'Public Relations Officer & Director of Information',
    role: 'Executive Officer',
    period: 'Jan–Oct 2025 · 2025/26 Session',
    badge: '+450% Growth',
    summary:
      'Rebranded and grew official SUG social media by 450% to 8,000+ followers while spearheading digital governance across campus.',
    details: [
      'Launched the official SUG website, WhatsApp channel, and digital suggestions box.',
      'Spearheaded the Digital Governance Initiative (DGI), Online Townhall, Online Shop v2, and Digital Archives Series.',
      'Co-organized the SUG x MTN Campus Invasion Tour (August 2025).',
      'Served concurrently as South East Zonal Chairman, Tertiary Institutions Public Relations Officers (2025).',
    ],
    tags: ['Civic Leadership', 'Digital Governance', 'PR Strategy', 'FUTO SUG'],
    image: '/media/paul-triumph.jpg',
    imageCaption: 'Oath of Office, trophies, sash & graduation portrait',
    pedestalPosition: [13.2, 0, -4.4],
    accent: 'gold',
  },
  {
    id: 'sug-src-25',
    wing: 'governance',
    title: '25th FUTO SUG Assembly (SRC)',
    subtitle: 'Students’ Representative Council · Software Engineering',
    role: 'Elected Member (MSRC) & Committee Chair',
    period: '2024',
    badge: 'Certified Service',
    summary:
      'Elected representative for Software Engineering Constituency, sponsoring landmark parliamentary legislation and chairing Media & Publicity.',
    details: [
      'Chairman, House Committee on Media & Publicity; Secretary, SICT Students Parliamentary Council.',
      'Member of Constitutional Review, Ethics & Privileges, and Traditional Affairs committees.',
      'Sponsored two landmark acts: FUTO SUG Virtual Parliamentary Act & FUTO SUG Hall Director of Health Creation Act.',
      'Awarded Certificate of Service on 21 Dec 2024, signed by Speaker Rt. Hon. Uzodinma Prisca Chinonyerem & Dean Prof. C. E. Orji.',
    ],
    tags: ['Parliament', 'Legislation', 'Constitutional Review', 'SRC'],
    image: '/media/cert-src-2024.jpg',
    imageCaption: 'SRC 25th Assembly Certificate of Service (21 Dec 2024)',
    pedestalPosition: [14.8, 0, -1.3],
    accent: 'terracotta',
  },
  {
    id: 'electoral-constitutional',
    wing: 'governance',
    title: 'Electoral & Constitutional Leadership',
    subtitle: 'Independent Commissions & Reforms',
    role: 'Chairman & Electoral Officer',
    badge: 'Governance',
    summary:
      'Entrusted with safeguarding democratic credibility, constitutional integrity, and transparent campus elections.',
    details: [
      'Chairman, Independent ASES Electoral Commission.',
      'Chairman, ASES Constitutional Review Committee.',
      'Electoral Officer, FUTO SUG Hall Election.',
    ],
    tags: ['Elections', 'Constitution', 'ASES', 'Transparency'],
    pedestalPosition: [14.8, 0, 1.9],
    accent: 'gold',
  },
  {
    id: 'ecosystem-community',
    wing: 'governance',
    title: 'Ecosystem & Community Leadership',
    subtitle: 'FUTO Blockchain Club, Injective & CSR',
    role: 'Co-Founder, Regional Lead & Volunteer',
    period: '2023–2026',
    badge: '400+ Students',
    summary:
      'Scaled technical communities, humanitarian outreach, and student mentorship across FUTO and the South East.',
    details: [
      'Lead & Co-Founder, FUTO Blockchain Club (launched Nov 2025, grew past 400 active students).',
      'Regional Community Lead, Injective Nigeria (Oct 2023–Jan 2025); Co-Founder, Graben Labs.',
      'Recipient of Most Impactful Representative of the People Award; Prelims Judge, Hack4FUTO 5.0.',
      'Spearheaded SUG Act of Love 2.0 Palliative Outreach, Suicide Prevention CSR, Tetfund Hall A Noticeboard Donation, Free ASICTS Faculty Fresher Tutorials & Night Study Marathon.',
      'Active across Rotaract Club of FUTO, IEEE FUTO, ASES, ENACTUS, and Anglican Chapel of Light ICT/Media Unit.',
    ],
    tags: ['Blockchain Club', 'Injective', 'Rotaract', 'CSR', 'IEEE'],
    image: '/media/cert-rotaract.jpg',
    imageCaption: 'Rotaract Club of FUTO Certificate of Membership',
    pedestalPosition: [13.2, 0, 4.9],
    accent: 'emerald',
  },
  {
    id: 'boys-brigade-sitc',
    wing: 'governance',
    title: 'Boys’ Brigade Nigeria (SITC 2022)',
    subtitle: 'SSO’s Medal Recipient — Best Participant',
    role: 'Best Participant · 2nd OCBC Company',
    period: '6–11 Sept 2022',
    badge: 'SSO’s Medal',
    summary:
      'Best Participant at the Imo State Council State Integrated Leadership Training Course (SITC 2022), earning the State Section Officer’s Medal.',
    details: [
      'Held at Holy Trinity Anglican Church, Oru, Ahiara Mbaise (6–11 Sept 2022).',
      'Represented the 2nd OCBC Company.',
    ],
    tags: ['Leadership', 'Boys’ Brigade', 'Medal Recipient', 'Imo State'],
    links: [
      {
        label: 'View Post on Facebook',
        url: 'https://www.facebook.com/share/p/1HLCSHEW3h/',
      },
    ],
    pedestalPosition: [10.8, 0, 0.3],
    accent: 'sapphire',
  },

  // ── 3. SCRIPTORIUM & PRESS GALLERY (WEST WING) ────────────────────────────
  {
    id: 'hot-fm-owerri',
    wing: 'media',
    title: 'Hot 99.5 FM Owerri',
    subtitle: 'Sports Media Broadcaster & Analyst',
    role: 'On-Air Broadcaster — Paul The Pundit',
    badge: 'Broadcast Radio',
    summary:
      'Delivering sharp tactical commentary, matchday analysis, and vibrant sports storytelling on Hot 99.5 FM Owerri as Paul The Pundit.',
    details: [
      'Known across Owerri and campus airwaves for clear analysis, energy, and football insight.',
    ],
    tags: ['Radio', 'Sports Analysis', 'Hot 99.5 FM', 'Paul The Pundit'],
    links: [
      {
        label: 'Watch / Follow on Facebook',
        url: 'https://www.facebook.com/share/1HD1Bd9GsK/',
      },
    ],
    pedestalPosition: [-13.6, 0, -3.9],
    accent: 'terracotta',
  },
  {
    id: 'fssj-journalism',
    wing: 'media',
    title: 'FUTO Society of Students Journalists',
    subtitle: 'FSSJ / NUJ Campus Chapter (2022–2025)',
    role: 'Coordinator, Asst. Sec. Gen & Co-Editor',
    period: '2022–2025',
    badge: 'Award of Service',
    summary:
      'Shaped campus journalism, editorial standards, and student press advocacy across FUTO.',
    details: [
      'Served as Coordinator, Assistant Secretary General, and Co-Editor.',
      'Received Award of Service dated 13 Dec 2026, signed by President Journ. Comr. Onyeche Ihechukwu C. & Coordinator Journ. Comr. Kalagbor David C.',
    ],
    tags: ['Journalism', 'NUJ', 'FSSJ', 'Editorial'],
    image: '/media/cert-fssj-2026.jpg',
    imageCaption: 'FSSJ / NUJ Award of Service (13 Dec 2026)',
    pedestalPosition: [-14.8, 0, -0.6],
    accent: 'gold',
  },
  {
    id: 'publications-founded',
    wing: 'media',
    title: 'Publications Founded',
    subtitle: 'Campus Print & Digital Press',
    role: 'Founder & Editor',
    badge: '3 Flagships',
    summary:
      'Founded and directed three signature student media publications documenting campus life, advocacy, and union history.',
    details: [
      'The Odyssey Weekly Online Newspaper.',
      'AKUKO ALUTA Bulletin.',
      'Official SUG Almanac.',
    ],
    tags: ['Publishing', 'The Odyssey', 'AKUKO ALUTA', 'Almanac'],
    pedestalPosition: [-14.8, 0, 2.7],
    accent: 'gold',
  },
  {
    id: 'shows-and-press',
    wing: 'media',
    title: 'Shows & Investigative Press',
    subtitle: 'Podcasts, Workshops & Punch News',
    role: 'Host & Co-Host',
    badge: 'Featured in Punch',
    summary:
      'Host of SUG Beyond The Books Podcast and PR PowerUp Workshop; co-hosted Rebuild FUTO Roads Journalism Week alongside national press.',
    details: [
      'Host of SUG Beyond The Books Podcast and PR PowerUp Communications Workshop.',
      'Co-Host of Rebuild FUTO Roads Journalism Week with coverage by Punch News.',
    ],
    tags: ['Podcast', 'PR PowerUp', 'Punch News', 'Advocacy'],
    links: [
      {
        label: 'Read Punch News Coverage',
        url: 'https://punchng.com/futo-students-cry-out-over-dilapidated-access-roads-insecurity/?amp',
      },
    ],
    pedestalPosition: [-13.2, 0, 5.2],
    accent: 'terracotta',
  },
  {
    id: 'substack-writing',
    wing: 'media',
    title: 'Essays & Writing on Substack',
    subtitle: '@paulthepundit',
    role: 'Author & Essayist',
    badge: 'Read Essays',
    summary:
      'Long-form reflections on technology, blockchain markets, civic leadership, sports, and building with legacy in mind.',
    details: [
      'Read essays, threads, and ongoing dispatches directly on Substack.',
    ],
    tags: ['Substack', 'Essays', 'Commentary', 'Writing'],
    links: [
      { label: 'Read on Substack', url: 'https://substack.com/@paulthepundit' },
    ],
    pedestalPosition: [-10.8, 0, 0.8],
    accent: 'sapphire',
  },

  // ── 4. ARENA & ORIGINS ATRIUM (SOUTH-WEST ALCOVE) ─────────────────────────
  {
    id: 'university-athletics',
    wing: 'arena',
    title: 'University Athletics & Mind Sports',
    subtitle: 'Medals, Scrabble & Campus Football',
    role: '6× Olympian · 7× Medallist · Sports Rep',
    badge: 'Champion Record',
    summary:
      'A multi-sport campus competitor across track, football, table tennis, and competitive Scrabble.',
    details: [
      '6× FUTO SUG Olympian & 7× Medallist (Anglican Chapel of Light FUTO Games).',
      '3× Scrabble Medallist (TRIBE FUTO Games powered by Carry1st) & FUTO Scrabble Team.',
      'Runner-Up (SICT Dean’s Cup 2021/22), 2× Runner-Up (ASES HOD’s Cup).',
      'Sports Rep for the Kaizen Class of 2026 Football Team.',
    ],
    tags: ['Athletics', 'Scrabble', 'Football', 'Table Tennis', 'Sprints'],
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'Paul wearing his athletic & academic medals with B.Tech scroll',
    pedestalPosition: [-10.4, 0, 9.6],
    accent: 'gold',
  },
  {
    id: 'chess-and-fpl',
    wing: 'arena',
    title: 'Chess & Broadcast Fun',
    subtitle: 'Chess.com: Ruthlessprof',
    role: 'Competitor & Event Host',
    badge: 'Ruthlessprof',
    summary:
      'Competitive chess mind and community games organizer blending sport, charity, and friendly rivalry.',
    details: [
      'Chess.com handle: Ruthlessprof.',
      'Co-Host of Blindfold Chess Charity Match featuring a Nigerian National Chess Champion.',
      'Host of ASES Fantasy Premier League.',
      'Also plays table tennis and sprints/runs.',
    ],
    tags: ['Chess', 'Ruthlessprof', 'Charity Match', 'FPL'],
    pedestalPosition: [-12.6, 0, 11.4],
    accent: 'sapphire',
  },
  {
    id: 'informatics-olympiad',
    wing: 'arena',
    title: 'Nigerian Olympiad in Informatics',
    subtitle: '2019/2020 First Round · Imo State',
    role: 'Gold Medallist',
    period: '2019/2020',
    badge: 'State Gold',
    summary:
      'Imo State Gold Medallist in the 2019/2020 Nigerian Olympiad in Informatics — an early spark for software engineering.',
    details: [
      'Verified official results record published on Scribd.',
    ],
    tags: ['Gold Medal', 'Informatics', 'Olympiad', 'Origins'],
    links: [
      {
        label: 'View Official Result',
        url: 'https://www.scribd.com/document/587971279/2019-2020-First-Round-Olympiad-Result',
      },
    ],
    pedestalPosition: [-10.6, 0, 13.5],
    accent: 'gold',
  },
  {
    id: 'spelling-bee',
    wing: 'arena',
    title: 'Nigeria Spelling Bee (17/18 Season)',
    subtitle: 'Abia State Qualifier',
    role: 'State Qualifier & Finalist',
    period: '2017/2018',
    badge: 'Verified Origin',
    summary:
      'Early national academic stage milestone as an Abia State Qualifier in the 2017/18 Nigeria Spelling Bee.',
    details: [
      'Certificate of Participation awarded to Uzochukwu Alajemba.',
      'Also served as Sports Prefect at Alvana Model Secondary School (2020/2021).',
    ],
    tags: ['Spelling Bee', 'Abia State', 'Alvana Model', 'Origins'],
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
        alt: 'Young Paul on stage holding microphone at Nigeria Spelling Bee',
      },
    ],
    pedestalPosition: [-13.6, 0, 13.8],
    accent: 'terracotta',
  },
  {
    id: 'futo-education',
    wing: 'arena',
    title: 'FUTO Education & Honours',
    subtitle: 'B.Tech Software Engineering · Kaizen Class of 2026',
    role: 'Second Class Honours (Upper Division)',
    period: '2021–2026',
    badge: 'Class of 2026',
    summary:
      'Federal University of Technology, Owerri — B.Tech in Software Engineering, graduating with Second Class Honours, Upper Division.',
    details: [
      'Member of the renowned Kaizen Class of 2026.',
      'Previously Sports Prefect at Alvana Model Secondary School (2020/2021).',
    ],
    tags: ['FUTO', 'Software Engineering', 'Kaizen 2026', 'Upper Division'],
    image: '/media/paul-graduate-medals.jpg',
    imageCaption: 'Graduate — Class of 2026, B.Tech Software Engineering',
    pedestalPosition: [-8.4, 0, 12.2],
    accent: 'emerald',
  },
];

export const CLUB_CRESTS = [
  {
    id: 'man-utd',
    name: 'Manchester United FC',
    motto: 'Glory, Glory',
    primary: '#B91C1C',
    secondary: '#D4AF37',
    monogram: 'MUFC',
    position: [-14.2, 2.35, 8.2] as [number, number, number],
    rotation: [0, Math.PI * 0.35, 0] as [number, number, number],
  },
  {
    id: 'heartland-fc',
    name: 'Heartland FC, Owerri',
    motto: 'Naze Millionaires',
    primary: '#1D4ED8',
    secondary: '#F5EFE2',
    monogram: 'HFC',
    position: [-14.6, 2.35, 10.6] as [number, number, number],
    rotation: [0, Math.PI * 0.38, 0] as [number, number, number],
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
    handle: '@realpauldpundit',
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
  {
    id: 'chess',
    label: 'Chess.com',
    handle: 'Ruthlessprof',
    url: 'https://www.chess.com/member/ruthlessprof',
    kind: 'chess',
  },
];
