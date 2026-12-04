import { projects, type Tradeoff } from './projects';

/** Points at a trade-off in projects.ts: project slug + its exact `choice` text. */
export interface TradeoffRef {
  project: string;
  choice: string;
}

export interface SkillGroup {
  name: string;
  skills: string[];
  evidence: string; // where the skills come from
  tradeoffRefs: TradeoffRef[];
}

export const skillGroups: SkillGroup[] = [
  {
    name: 'Languages',
    skills: ['Python', 'SQL', 'TypeScript'],
    evidence: 'Resume; PaperStocks',
    tradeoffRefs: [],
  },
  {
    name: 'Machine Learning & Deep Learning',
    skills: ['scikit-learn', 'TensorFlow', 'TensorFlow Lite', 'Keras', 'Hugging Face Transformers', 'YOLO', 'Ultralytics', 'OpenCV', 'NLP', 'Computer Vision', 'Model Evaluation & Optimization', 'Hyperparameter Tuning'],
    evidence: 'Resume; Machine Learning and Deep Learning specializations',
    tradeoffRefs: [
      { project: 'trinetra', choice: 'Quantized TensorFlow Lite models' },
      { project: 'spamurai', choice: 'Multinomial Naive Bayes' },
    ],
  },
  {
    name: 'Graph ML',
    skills: ['Graph Neural Networks (GNN)', 'GCN', 'GAT'],
    evidence: 'Resume',
    tradeoffRefs: [{ project: 'cryptocop', choice: 'GCN embeddings alongside classic graph metrics' }],
  },
  {
    name: 'Data Analysis & Visualization',
    skills: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Tableau (LOD, Data Storytelling)', 'Exploratory Data Analysis', 'Feature Engineering', 'Data Cleaning', 'Data Normalization'],
    evidence: 'Resume',
    tradeoffRefs: [{ project: 'datarift', choice: 'LOD expressions' }],
  },
  {
    name: 'Databases & Search',
    skills: ['PostgreSQL', 'MySQL', 'MeiliSearch'],
    evidence: 'Resume',
    tradeoffRefs: [
      { project: 'mailmind', choice: 'MeiliSearch' },
      { project: 'swipewise', choice: 'Triggers and stored procedures in the database' },
    ],
  },
  {
    name: 'Web & Backend',
    skills: ['Next.js', 'React', 'Express', 'Prisma', 'Redis', 'BullMQ', 'Socket.IO', 'Docker'],
    evidence: 'PaperStocks',
    tradeoffRefs: [{ project: 'paperstocks', choice: 'Order matching inside the API process' }],
  },
  {
    name: 'Tools & APIs',
    skills: ['Git', 'Postman', 'KNIME', 'REST APIs'],
    evidence: 'Resume',
    tradeoffRefs: [],
  },
  {
    name: 'Generative AI & RAG',
    skills: ['RAG', 'Vector Databases', 'LangChain', 'LangGraph', 'AI Agents'],
    evidence: 'IBM RAG and Agentic AI certificate',
    tradeoffRefs: [],
  },
  {
    name: 'Cloud',
    skills: ['AWS (Certified Cloud Practitioner)'],
    evidence: 'AWS certification',
    tradeoffRefs: [],
  },
];

/** Public trade-offs for a group. Resolved from `projects`, which holds only confirmed ones, so unconfirmed trade-offs never appear. */
export function groupTradeoffs(group: SkillGroup): (Tradeoff & { projectName: string })[] {
  return group.tradeoffRefs.flatMap((ref) => {
    const project = projects.find((p) => p.slug === ref.project);
    const t = project?.architecture.tradeoffs.find((x) => x.choice === ref.choice);
    return project && t ? [{ ...t, projectName: project.name }] : [];
  });
}
