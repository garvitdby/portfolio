export type Status = 'Live' | 'In development' | 'Code only';
export const categories = ['Applied AI', 'Data', 'Web products'] as const;
export type Category = (typeof categories)[number];

export interface Tradeoff {
  choice: string;
  over: string;
  why: string;
  confirmed?: true; // set only by the owner; without it a trade-off is never rendered, exported or indexed
}

/** A short looping demo (animated WebP in public/), with a still poster for reduced motion. */
export interface Demo {
  src: string;
  poster: string;
  alt: string;
  width: number;
  height: number;
}

/** A table copied exactly from the project's own measured-metrics file. */
export interface MetricsTable {
  title: string;
  note: string;
  head: string[];
  rows: string[][];
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  status: Status;
  featured: boolean; // true = shown on home
  category: Category;
  year: string; // YYYY; earliest evidence (repo date, internship) unless the owner gave it
  stack: string[];
  highlights: string[];
  links: { live?: string; repo?: string };
  architecture: { pipeline: string[]; tradeoffs: Tradeoff[] };
  demo?: Demo;
  metrics?: { source: string; tables: MetricsTable[] };
  limitations?: string[];
}

/** The only way to read trade-offs: fails closed, keeps only confirmed: true. */
export function publicTradeoffs(tradeoffs: readonly Tradeoff[]): Tradeoff[] {
  return tradeoffs.filter((t) => t.confirmed === true);
}

// Raw data, unconfirmed trade-offs included. Not exported: everything outside this file reads `projects`.
const allProjects: Project[] = [
  {
    slug: 'paperstocks',
    name: 'PaperStocks',
    tagline: 'Paper trading for Indian stocks and F&O with live Upstox market data.',
    status: 'Live',
    featured: true,
    category: 'Web products',
    year: '2026',
    stack: ['TypeScript', 'Next.js 15', 'Express 5', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'Socket.IO', 'Upstox API', 'Docker'],
    highlights: [
      'Multi-user simulator with Google sign-in. Every account starts with ₹10,00,000 of virtual funds recorded in a transaction ledger.',
      'MARKET orders fill at the last traded price. LIMIT and SL orders rest as pending and are matched on every live tick, with cash and position updated in one database transaction.',
      'Scheduled jobs run intraday square-off and F&O expiry settlement against dated NSE/BSE session schedules, including the closing auction session.',
    ],
    links: { live: 'https://paperstocks.in' },
    architecture: {
      pipeline: [
        'Upstox Market Data Feed V3 (WebSocket, protobuf)',
        'Redis pub/sub fan-out + last-traded-price cache',
        'Express API: order matcher + Socket.IO rooms',
        'PostgreSQL via Prisma: orders, positions, funds ledger',
        'BullMQ jobs: square-off, auction match, expiry settlement',
        'Next.js client: charts, option chain, order ticket',
      ],
      tradeoffs: [], // owner's decision: PaperStocks trade-offs are never published
    },
  },
  {
    slug: 'cryptocop',
    name: 'CryptoCop',
    tagline: 'Multi-chain crypto wallet forensics: sanctions exposure, explainable risk scores and case reports.',
    status: 'Live',
    featured: true,
    category: 'Applied AI',
    year: '2025',
    stack: ['Python', 'JavaScript', 'Cloudflare Workers', 'NetworkX', 'Graph Neural Networks', 'Groq LLM', 'OFAC SDN'],
    highlights: [
      'Scores any wallet on 11 chains (Ethereum, Polygon, Arbitrum, BSC, Bitcoin, Bitcoin Cash, Litecoin, Dogecoin, Dash, Solana, TRON), plus an address-only check for Monero and Zcash, against 1,065 OFAC-sanctioned addresses, 657 exchange wallets and public phishing and exploit lists. Every point of the 0–100 score names its reason and the transactions behind it.',
      'The risk engine runs in the browser on one free Cloudflare Worker: a JavaScript port of the Python engine, checked against it by 51 shared parity cases, so searched wallets are never stored.',
      'AI summaries (Groq) are rejected if they mention an address, number or score not in the computed facts. A downloadable Markdown case file lists every transfer with its full source and destination address.',
      'Benchmarked on the Elliptic Bitcoin dataset (204k transactions, temporal split), CPU only: Random Forest reaches illicit-class F1 0.80 and PR-AUC 0.78, a two-layer GCN 0.59, in line with the published results.',
    ],
    links: { live: 'https://cryptocop.garvitdubey.me' },
    architecture: {
      pipeline: [
        'Chain APIs (Etherscan V2, NodeReal, Helius, TronGrid, Esplora, BlockCypher, Haskoin) and bridge APIs',
        'Worker proxy: hides API keys, caches, rate-limits',
        'Normalization into one transfer schema (block times only)',
        'Labels: OFAC SDN, eth-labels, Forta, curated (each with source and date)',
        'Explainable risk engine in the browser (parity-tested port of Python)',
        'Graph view, fact-checked AI summary, Markdown case report',
      ],
      tradeoffs: [
        {
          choice: 'Explainable heuristics for the live risk score',
          over: 'a graph neural network classifier',
          why: 'On the Elliptic benchmark a Random Forest on the raw features beat a GCN (F1 0.80 vs 0.59) and GCN embeddings added nothing, and every point of the score must name its reason.',
          confirmed: true,
        },
        {
          choice: 'A browser-side engine on one free Worker',
          over: 'a hosted Python backend',
          why: 'Zero hosting cost and no server that stores searched wallets. Shared parity cases keep the JavaScript port identical to the Python source.',
          confirmed: true,
        },
        {
          choice: 'Markdown reports',
          over: 'interactive-only output',
          why: 'Findings become a portable, plain-text record that can be shared and versioned.',
          confirmed: true,
        },
      ],
    },
  },
  {
    slug: 'trinetra',
    name: 'TriNetra: Awake, Aware, Always',
    tagline: 'Privacy-first CCTV analytics: weapon, fire/smoke and Guarded Object detection that runs in the browser.',
    status: 'Live',
    featured: true,
    category: 'Applied AI',
    year: '2025',
    stack: ['Python', 'ONNX Runtime', 'ONNX Runtime Web', 'YOLO11n', 'Ultralytics', 'Kaggle', 'OpenCV', 'ByteTrack', 'TypeScript', 'Preact', 'Vite', 'Cloudflare Workers', 'FastAPI', 'SQLite'],
    // Every number here is copied from docs/metrics.md in the TriNetra repo (tests/trinetra-metrics.test.ts checks).
    highlights: [
      'Trained YOLO11n weapon and fire/smoke detectors on Kaggle and exported them to FP16 ONNX. They run on CPU in Python (52 ms and 49 ms per image) and entirely in the browser on a static Cloudflare site, so camera frames never leave the device and there is no server to pay for.',
      'Weapon detector on a 1,660-image held-out test split grouped by source image: gun precision 0.880 and recall 0.762, heavy-weapon AP50 0.893. On the previous YOLOv5s model\'s own validation images, gun AP50 rose from 0.529 to 0.740 and heavy-weapon from 0.262 to 0.854.',
      'Cut false alarms with a threshold tuned on the validation split and a 2-of-3 frame vote: 0 false alerts in 7.3 minutes of night-time home CCTV and 0.55 per minute in a kitchen clip. Knife (recall 0.069 on 29 test boxes) is reported but never raises an alert.',
      'Built a Guarded Object rule engine (interaction, removal, loitering, intrusion) on tracked detections. The Python and TypeScript versions replay the same JSON test vectors. Alerts go to a SQLite event log and, opt-in, to the phone via ntfy or Telegram.',
    ],
    links: { live: 'https://trinetra.garvitdubey.me', repo: 'https://github.com/garvitdby/trinetra' },
    demo: {
      src: '/projects/trinetra/demo.webp',
      poster: '/projects/trinetra/demo-poster.webp',
      alt: 'TriNetra on a phone: a zone is drawn around a laptop, a hand takes the laptop, and an interaction event is logged with a snapshot',
      width: 480,
      height: 942,
    },
    architecture: {
      pipeline: [
        'Webcam, uploaded photo (browser) or webcam, RTSP, video file (CLI)',
        'FP16 ONNX models from the Hugging Face Hub, SHA-256 checked',
        'ONNX Runtime Web in a worker (browser) or ONNX Runtime (Python), CPU only',
        'YOLO11n detectors: weapon, fire/smoke, COCO person + objects',
        'Tracking (ByteTrack in the CLI, IoU + Hungarian in the browser) and Guarded Object zone rules',
        'Alerts: on-screen overlay in the browser. In the CLI, a snapshot, a SQLite event log and opt-in ntfy/Telegram push',
      ],
      tradeoffs: [
        {
          choice: 'All detection in the browser with ONNX Runtime Web',
          over: 'a hosted inference API',
          why: 'Zero hosting cost, and camera frames never leave the device.',
          confirmed: true,
        },
        {
          choice: 'The same ONNX model files in the browser, CLI and API',
          over: 'PyTorch or TensorFlow at runtime',
          why: 'Runs on CPU with no GPU, and every surface uses one set of weights.',
          confirmed: true,
        },
        {
          choice: 'JSON test vectors replayed by both Python and TypeScript',
          over: 'porting the rules by hand',
          why: "The browser's box decoding and Guarded Object rules are checked to match the Python output exactly.",
          confirmed: true,
        },
        {
          choice: 'Knife reported, never alerting',
          over: 'alerting on every weapon class',
          why: 'Knife recall is 0.069 on 29 test boxes, too low to trust as an alarm.',
          confirmed: true,
        },
      ],
    },
    metrics: {
      source: 'docs/metrics.md, generated 2026-12-21 by scripts/evaluate.py through the deployed ONNX pipeline on CPU',
      tables: [
        {
          title: 'Weapon (box level)',
          note: 'Held-out test split, 1660 images. Conf 0.45, IoU ≥ 0.5. Knife is experimental: reported, never alerts.',
          head: ['Class', 'Boxes', 'P', 'R', 'AP50'],
          rows: [
            ['gun', '839', '0.880', '0.762', '0.834'],
            ['heavy-weapon', '1053', '0.921', '0.817', '0.893'],
            ['knife', '29', '1.000', '0.069', '0.127'],
          ],
        },
        {
          title: 'Fire / smoke (image level)',
          note: 'A different source from the training data (D-Fire). An image counts as flagged if any box clears the threshold.',
          head: ['Images', 'Precision', 'Recall', 'False-positive rate'],
          rows: [['171', '0.884', '0.437', '0.060']],
        },
        {
          title: 'False alerts on clips with no weapon or fire',
          note: 'Sampled at 2 fps, 10 s alert cooldown, weapon needs 2 of the last 3 frames. nofire1 is home CCTV at night, nofire2 a kitchen with a lit gas stove, test_vid traffic.',
          head: ['Module', 'Clip', 'Minutes', 'Frames alerting', 'Alert events', 'False alerts / min'],
          rows: [
            ['weapon', 'nofire1.mp4', '7.3', '0.0%', '0', '0.00'],
            ['fire-smoke', 'nofire1.mp4', '7.3', '0.0%', '0', '0.00'],
            ['weapon', 'nofire2.mp4', '5.4', '0.5%', '3', '0.55'],
            ['fire-smoke', 'nofire2.mp4', '5.4', '1.5%', '2', '0.37'],
            ['weapon', 'test_vid.mp4', '1.3', '0.0%', '0', '0.00'],
          ],
        },
        {
          title: 'CPU latency',
          note: 'Median of 20 warm runs on one image, Intel i7 laptop, CPU only. A busy machine can be several times slower (about 5× in one measurement).',
          head: ['Module', 'Model', 'ms'],
          rows: [
            ['weapon', 'weapon_yolo11n_fp16.onnx', '52'],
            ['fire-smoke', 'fire_smoke_yolo11n_fp16.onnx', '49'],
          ],
        },
      ],
    },
    limitations: [
      'Decision support only: it misses things and raises false alarms, so a person must check every alert.',
      'Knife recall is 0.069 on 29 test boxes, so knife is reported but never alerts.',
      'Fire/smoke recall is 0.437 on images unlike its training data, and one smoke clip had no frames flagged.',
      'In a kitchen clip, appliances and steel bottles caused 0.55 false weapon alerts per minute.',
      'Guarded Object has not been evaluated with numbers yet. In the browser, track ids can swap when two people cross slowly.',
      'The browser runs on CPU (WebAssembly) only. The WebGPU build is over Cloudflare’s 25 MiB per-file limit.',
    ],
  },
  {
    slug: 'eventhub',
    name: 'EventHub',
    tagline: 'Events in four Indian cities, and a circle of up to six people to go with.',
    status: 'Live',
    featured: true,
    category: 'Web products',
    year: '2026',
    stack: ['TypeScript', 'Astro', 'Cloudflare Workers', 'Cloudflare D1', 'Drizzle ORM', 'Python', 'GitHub Actions', 'MapLibre', 'Web Push', 'Telegram Bot API'],
    highlights: [
      'Collects upcoming events in Delhi NCR, Bengaluru, Mumbai and Hyderabad from Luma, Meetup and AllEvents every six hours. Near-identical titles on the same day in the same city are merged into one listing, and every listing links to its original booking page.',
      'Places people going to the same event in a circle of up to six. Plain rules compare age group, shared interests and energy, and never put blocked people together.',
      'Circle chat opens 72 hours before the event once three people are in. A private chat opens only when two people wave at each other, and people and messages can be reported.',
      'Runs at zero cost on free plans: the site and database on Cloudflare, the scrapers on GitHub Actions. It also has a map, an installable app, opt-in notifications and a daily Telegram post for each city.',
    ],
    links: { live: 'https://eventhub.garvitdubey.me', repo: 'https://github.com/garvitdby/eventhub' },
    architecture: {
      pipeline: [
        'Cloudflare cron starts a GitHub Actions job every six hours',
        'Python scrapers read schema.org event data, robots.txt checked',
        'Clean, categorize and merge duplicates (RapidFuzz)',
        'Cloudflare D1 database via Drizzle',
        'Astro site on Cloudflare Workers: events, map, circles and chat',
        'Web push alerts and daily Telegram posts',
      ],
      tradeoffs: [
        {
          choice: 'Plain rules for matching people',
          over: 'a machine learning model',
          why: 'Most listings are little more than a title and there are few users yet, so a model would have little to learn from.',
          confirmed: true,
        },
        {
          choice: 'Reading schema.org event data',
          over: 'a custom parser for each site',
          why: 'A new source that publishes the same data needs no new code.',
          confirmed: true,
        },
        {
          choice: 'Counting places and joining a circle in one SQL statement',
          over: 'checking first, then inserting',
          why: "Two people joining at the same moment can't both take the last place.",
          confirmed: true,
        },
        {
          choice: 'Empty push notifications that fetch their text',
          over: 'encrypted text inside each push',
          why: 'Encryption cost about 1 ms of CPU per device, and the free plan allows 10 ms per scheduled run.',
          confirmed: true,
        },
      ],
    },
    limitations: [
      'Circles are matched with plain rules, not machine learning.',
      'Most listings carry no price, so it is shown as unknown.',
      'Categories come from keywords in the listing, so many events stay under Other.',
    ],
  },
  {
    slug: 'mailmind',
    name: 'MailMind',
    tagline: 'Private AI assistant for the Gmail thread you have open.',
    status: 'Code only',
    featured: false,
    category: 'Applied AI',
    year: '2026',
    stack: ['JavaScript', 'Chrome Extension (Manifest V3)', 'Gemini Nano (on-device)', 'Gemini API (optional)'],
    highlights: [
      'Finds text hidden in an email to manipulate AI assistants, shows it to the reader and keeps it away from its own AI.',
      'Flags lookalike senders, deceptive links, risky attachments and pressure tactics with local rules, no AI needed.',
      'Tracks promises made by both sides, checks each AI quote against the thread and sets reminders. Also drafts replies, but never sends them.',
    ],
    links: { repo: 'https://github.com/garvitdby/mailmind' },
    architecture: {
      pipeline: [
        'Read the open Gmail thread',
        'Local injection and phishing checks',
        'On-device AI, or your own Gemini key',
        'Check quotes against the thread',
        'Summary, reply draft, promises and events',
      ],
      tradeoffs: [
        {
          choice: 'On-device AI by default',
          over: 'a hosted LLM API',
          why: 'Email text stays on the computer and there is no running cost.',
          confirmed: true,
        },
        {
          choice: 'Reading the open Gmail page',
          over: 'the Gmail API',
          why: 'No OAuth access to the whole mailbox and no server to run.',
          confirmed: true,
        },
        {
          choice: 'Local rules for the safety checks',
          over: 'asking an AI model',
          why: 'They work without a model, and every warning comes with a reason.',
          confirmed: true,
        },
      ],
    },
    limitations: [
      'Safety checks are hints. No warning does not mean an email is safe.',
      'On-device AI needs desktop Chrome 138 or newer and 22 GB of free disk space.',
      'A change to the Gmail page layout can break reading.',
    ],
  },
  {
    slug: 'spamurai',
    name: 'Spamurai',
    tagline: 'Spam/ham text message classifier.',
    status: 'Code only',
    featured: false,
    category: 'Applied AI',
    year: '2024',
    stack: ['Python', 'scikit-learn', 'Pandas', 'NLP', 'pickle'],
    highlights: [
      'Analyzed a 5,000-row labeled text dataset with data cleaning, EDA, text vectorization and feature engineering.',
      'Trained and evaluated 11 models, including Logistic Regression, SVM, KNN, Random Forest and Naive Bayes.',
      'Multinomial Naive Bayes reached over 97% precision and accuracy, and the full pipeline is saved with pickle.',
    ],
    links: { repo: 'https://github.com/garvitdby/Spam-Classifier' },
    architecture: {
      pipeline: [
        'Labeled dataset (5,000 messages)',
        'Cleaning + EDA',
        'Text vectorization + feature engineering',
        'Train and compare 11 models',
        'Multinomial Naive Bayes pipeline saved with pickle',
      ],
      tradeoffs: [
        {
          choice: 'Multinomial Naive Bayes',
          over: '10 other models, including SVM and Random Forest',
          why: 'Best precision (97%+) in the comparison. In spam filtering, high precision means fewer real messages flagged as spam.',
          confirmed: true,
        },
        {
          choice: 'A pickled pipeline',
          over: 'a hosted model server',
          why: 'The whole pipeline reloads in one step with no serving infrastructure.',
          confirmed: true,
        },
      ],
    },
  },
  {
    slug: 'swipewise',
    name: 'SwipeWise',
    tagline: 'Credit card management database in PostgreSQL.',
    status: 'Code only',
    featured: false,
    category: 'Data',
    year: '2024',
    stack: ['PostgreSQL', 'SQL', 'PL/pgSQL'],
    highlights: [
      'Normalized PostgreSQL schema with 8 relational tables for customers, transactions, rewards and promotional offers.',
      'Automation through 2 stored procedures and 2 triggers for reward-point computation and signup bonuses.',
      'SQL best practices for data retrieval, integrity and maintainability across profiles, rewards and offer tracking.',
    ],
    links: { repo: 'https://github.com/garvitdby/Credit-card-management-system-' },
    architecture: {
      pipeline: [
        '8 normalized tables: Customer, Credit card type, cust_card, Billing, Transaction, Offers, offer_card, offers_used',
        'Triggers: signup bonus, reward points on each transaction',
        'Stored procedures for reward computation',
        'Query layer for profiles, rewards and offer tracking',
      ],
      tradeoffs: [
        {
          choice: 'Triggers and stored procedures in the database',
          over: 'reward logic in application code',
          why: 'Rewards and bonuses are applied the same way no matter which client writes the transaction.',
          confirmed: true,
        },
        {
          choice: 'A normalized schema',
          over: 'fewer, wider tables',
          why: 'Keeps data consistent with no duplicated customer or offer records.',
          confirmed: true,
        },
      ],
    },
  },
  {
    slug: 'datarift',
    name: 'DataRift: Nations In Numbers',
    tagline: 'Macroeconomic storytelling across 18 nations in Tableau.',
    status: 'Code only',
    featured: false,
    category: 'Data',
    year: '2024',
    stack: ['Tableau', 'LOD expressions', 'Data storytelling'],
    highlights: [
      'Analyzed macroeconomic indicators across 18 nations and 36 features for fiscal year 2023, including FDI flows, R&D budgets and Debt-to-GDP ratios.',
      'Built 6 interactive Tableau dashboards and stories with LOD expressions, scatter plots and geographic maps covering economic trends, job markets, generational inequality and gender pay gaps.',
      'Compared GDP with GNP to assess corporate distortion, and quantified the correlation between R&D investment and patent generation.',
    ],
    links: { repo: 'https://github.com/garvitdby/GDP-Analysis' },
    architecture: {
      pipeline: [
        'Dataset: 18 nations × 36 indicators (FY2023)',
        'Tableau LOD expressions',
        '6 interactive dashboards + stories',
      ],
      tradeoffs: [
        {
          choice: 'Tableau dashboards and stories',
          over: 'static charts in a notebook',
          why: 'Viewers filter and explore by country themselves, without code.',
          confirmed: true,
        },
        {
          choice: 'LOD expressions',
          over: 'pre-aggregating the data outside Tableau',
          why: 'Country-level and group-level figures are computed in the same view from one dataset.',
          confirmed: true,
        },
      ],
    },
  },
];

/** Public view of the projects: trade-offs pass through publicTradeoffs(), so unconfirmed ones never leave this file. */
export const projects: Project[] = allProjects.map((p) => ({
  ...p,
  architecture: { ...p.architecture, tradeoffs: publicTradeoffs(p.architecture.tradeoffs) },
}));

/** For tests only: does the raw data hold this trade-off (confirmed or not)? */
export function hasTradeoff(slug: string, choice: string): boolean {
  return allProjects.some((p) => p.slug === slug && p.architecture.tradeoffs.some((t) => t.choice === choice));
}

/** For tests only: how many trade-offs are being held back. */
export const unconfirmedTradeoffCount = allProjects.reduce(
  (n, p) => n + p.architecture.tradeoffs.filter((t) => t.confirmed !== true).length,
  0,
);
