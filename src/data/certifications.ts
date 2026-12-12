export interface Certification {
  title: string;
  issuer: string;
  issued: string; // YYYY-MM-DD
  expires?: string; // YYYY-MM-DD
  pdf: string;
  verifyUrl: string;
  credentialId?: string;
}

// Newest first.
export const certifications: Certification[] = [
  {
    title: 'IBM RAG and Agentic AI (Professional Certificate, 8 courses)',
    issuer: 'IBM Skills Network · Coursera',
    issued: '2025-12-30',
    pdf: '/certificates/ibm-rag-agentic-ai.pdf',
    verifyUrl: 'https://coursera.org/verify/professional-cert/UVWV8TOHW678',
  },
  {
    title: "CS50x: CS50's Introduction to Computer Science",
    issuer: 'HarvardX · edX (David J. Malan)',
    issued: '2025-06-02',
    pdf: '/certificates/harvardx-cs50x.pdf',
    verifyUrl: 'https://courses.edx.org/certificates/44e2c21b85914f9cb7a79ef6bf58e1bc',
  },
  {
    title: 'Deep Learning (Specialization, 5 courses)',
    issuer: 'DeepLearning.AI · Coursera (Andrew Ng)',
    issued: '2025-02-07',
    pdf: '/certificates/deep-learning-specialization.pdf',
    verifyUrl: 'https://coursera.org/verify/specialization/DY5YXOKS20ER',
  },
  {
    title: 'Machine Learning (Specialization, 3 courses)',
    issuer: 'DeepLearning.AI & Stanford Online · Coursera (Andrew Ng)',
    issued: '2024-08-28',
    pdf: '/certificates/machine-learning-specialization.pdf',
    verifyUrl: 'https://coursera.org/verify/specialization/6L3RJTW7UBL8',
  },
  {
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    issued: '2024-03-30',
    expires: '2027-03-30',
    pdf: '/certificates/aws-cloud-practitioner.pdf',
    verifyUrl: 'https://cp.certmetrics.com/amazon/en/public/verify/credential/d6d50527a7ed4c8c9ea77ec654dab133',
    credentialId: 'd6d50527a7ed4c8c9ea77ec654dab133',
  },
];
