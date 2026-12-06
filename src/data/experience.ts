export interface Experience {
  role: string;
  org: string;
  location: string;
  start: string; // YYYY-MM
  end: string; // YYYY-MM
  highlights: string[]; // full bullets (Resume)
  points: string[]; // short bullets (About fly-through), each a condensed highlight
}

export const experience: Experience[] = [
  {
    role: 'Funding & Technology Intern',
    org: 'Startup India, DPIIT, Ministry of Commerce & Industry, Govt. of India',
    location: 'New Delhi, India',
    start: '2026-01',
    end: '2026-08',
    highlights: [
      'Reviewed the BHASKAR digital platform, analyzing raw-enriched-curated data architecture, AI-driven matchmaking, system integration, and scalability requirements.',
      'Processed incubator funding requests, compliance documentation, and Trust and Retention Accounts (TRAs), identified discrepancies, facilitated Sanction Orders with the Indian Finance Wing (IFW), executed Output-Outcome Monitoring Framework (OOMF) data verification, and coordinated quarterly reviews across 200+ incubators.',
      'Contributed to upcoming scheme concept notes, Expenditure Finance Committee (EFC) notes, and budget outlays, managed National Startup Day 2026, and supported India-EU Business Forum engagements.',
    ],
    points: [
      'Reviewed the BHASKAR platform’s data architecture and AI matchmaking.',
      'Verified funding and compliance data across 200+ incubators.',
      'Drafted scheme and EFC notes, and managed National Startup Day 2026.',
    ],
  },
  {
    role: 'Intern',
    org: 'Gurugram Cyber Police',
    location: 'Gurugram, India',
    start: '2025-06',
    end: '2025-07',
    highlights: [
      'Developed a modular CLI framework with 8 subcommands and 45 arguments for graph analysis and semantic edge classification using Graph Convolutional Networks (GCN) and Graph Attention Networks (GAT).',
      'Engineered machine-learning-ready embeddings for anomaly detection using custom low-level parsing to extract transaction addresses, and engaged with Senior Blockchain Researchers from the Ministry of Defence.',
      'Selected from a pool of over 10,000 applicants.',
    ],
    points: [
      'Built a graph-analysis CLI with GCN and GAT: 8 subcommands, 45 arguments.',
      'Engineered ML-ready embeddings for blockchain anomaly detection.',
      'Selected from 10,000+ applicants.',
    ],
  },
];
