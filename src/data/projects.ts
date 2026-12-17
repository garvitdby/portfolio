export type Status = 'Live' | 'In development' | 'Code only';
export const categories = ['Applied AI', 'Data', 'Web products'] as const;
export type Category = (typeof categories)[number];

export interface Tradeoff {
  choice: string;
  over: string;
  why: string;
  confirmed?: true; // set only by the owner; without it a trade-off is never rendered, exported or indexed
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
      'The risk engine runs in the browser on one free Cloudflare Worker: a JavaScript port of the Python engine, checked against it by 45 shared parity cases, so searched wallets are never stored.',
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
    tagline: 'Real-time AI video and image surveillance for public safety.',
    status: 'In development',
    featured: true,
    category: 'Applied AI',
    year: '2025',
    stack: ['Python', 'YOLOv5', 'TensorFlow Lite', 'OpenCV', 'Transfer learning'],
    highlights: [
      'Multi-model real-time surveillance across CCTV feeds, using transfer learning for weapon detection, face recognition, fire/smoke and accident alerts.',
      'ORB + FLANN feature matching and quantized models reach sub-500 ms latency on CPU and cut false positives by 35%.',
      'Modular workflows with config-based toggling, automated timestamped alerts, and forensic logging of 200+ events across six AI modules.',
    ],
    links: {},
    architecture: {
      pipeline: [
        'CCTV / video / image input',
        'OpenCV frame capture',
        'ORB + FLANN feature matching for tracking',
        'Quantized detection models (YOLOv5, TensorFlow Lite), toggled by config',
        'Timestamped alerts + forensic event log',
      ],
      tradeoffs: [
        {
          choice: 'Quantized TensorFlow Lite models',
          over: 'full-precision models',
          why: 'Keeps inference under 500 ms on a CPU, with no GPU required.',
          confirmed: true,
        },
        {
          choice: 'ORB + FLANN feature matching for tracking',
          over: 'running full detection on every frame',
          why: 'Lightweight matching follows objects between detections, saving CPU time.',
          confirmed: true,
        },
        {
          choice: 'Config-based module toggling',
          over: 'one always-on pipeline',
          why: 'Only the modules a site needs consume compute.',
          confirmed: true,
        },
      ],
    },
  },
  {
    slug: 'mailmind',
    name: 'MailMind',
    tagline: 'Automated email intelligence: ingest, search, summarize and act.',
    status: 'In development',
    featured: true,
    category: 'Applied AI',
    year: '2025',
    stack: ['Python', 'SQL', 'MySQL', 'Gmail API', 'OAuth2', 'MeiliSearch', 'Hugging Face Transformers (T5)', 'Google Calendar API', 'Slack API', 'Postman'],
    highlights: [
      'Automated email ingestion with the Gmail API and OAuth2, with structured storage in MySQL.',
      'MeiliSearch full-text indexing, T5 (Hugging Face) summarization and intent detection, and heuristic dynamic labeling.',
      'Google Calendar and Slack integrations for contextual meeting scheduling and alerts, with APIs tested and debugged in Postman.',
    ],
    links: {},
    architecture: {
      pipeline: [
        'Gmail API ingestion (OAuth2)',
        'MySQL structured storage',
        'MeiliSearch full-text index',
        'T5 summarization + intent detection, heuristic labels',
        'Google Calendar scheduling + Slack alerts',
      ],
      tradeoffs: [
        {
          choice: 'MeiliSearch',
          over: "MySQL's built-in full-text search",
          why: 'Typo-tolerant, fast search over email text without tuning SQL indexes.',
          confirmed: true,
        },
        {
          choice: 'T5 run locally via Hugging Face',
          over: 'a hosted LLM API',
          why: 'No per-request cost, and email content stays on the machine.',
          confirmed: true,
        },
        {
          choice: 'Heuristic labeling',
          over: 'a trained classifier',
          why: 'Works without a labeled email dataset.',
          confirmed: true,
        },
      ],
    },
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
