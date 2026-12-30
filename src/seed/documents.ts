// OWNER: P4. Seed packages and documents (4 packages' worth of docs for mock mode).
import type { ApplicationPackage, CvContent, Document, LetterContent } from "@/types";
import { DEMO_USER } from "./demo-user";

const pkgId = (n: number) => `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const docId = (n: number) => `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const oppId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const SEED_PACKAGES: ApplicationPackage[] = [
  {
    id: pkgId(1),
    user_id: DEMO_USER.id,
    name: "Gates Cambridge Scholarship",
    opportunity_id: oppId(8),
    created_at: "2026-12-02T09:00:00.000Z",
    updated_at: "2026-12-10T14:20:00.000Z",
  },
  {
    id: pkgId(2),
    user_id: DEMO_USER.id,
    name: "Google Student Internships",
    opportunity_id: oppId(20),
    created_at: "2026-12-05T11:30:00.000Z",
    updated_at: "2026-12-11T16:45:00.000Z",
  },
  {
    id: pkgId(3),
    user_id: DEMO_USER.id,
    name: "CERN Summer Student Programme",
    opportunity_id: oppId(18),
    created_at: "2026-12-08T08:15:00.000Z",
    updated_at: "2026-12-12T10:00:00.000Z",
  },
  {
    id: pkgId(4),
    user_id: DEMO_USER.id,
    name: "Stipendium Hungaricum",
    opportunity_id: oppId(4),
    created_at: "2026-12-10T13:00:00.000Z",
    updated_at: "2026-12-14T17:10:00.000Z",
  },
];

const ACADEMIC_CV_CONTENT: CvContent = {
  personal: {
    full_name: "Nour Hassan",
    email: "demo.student@sims.test",
    phone: "+20 100 555 0148",
    location: "Cairo, Egypt",
    summary:
      "Computer Science senior focused on applied machine learning and educational technology, with research experience in Arabic NLP and full-stack TypeScript development.",
  },
  education: [
    {
      institution: "Cairo University",
      degree: "B.Sc. in Computer Science",
      start_date: "2022-09",
      end_date: "2026-06",
      details: "GPA: 3.4 / 4.0. Coursework: Machine Learning, Algorithms, Databases, Distributed Systems.",
    },
  ],
  experience: [
    {
      title: "Undergraduate Research Assistant",
      organization: "Cairo University, AI Lab",
      start_date: "2025-09",
      end_date: "2026-05",
      description:
        "Evaluated transformer-based text classification models for Arabic news corpora and built reproducible benchmarking scripts in Python.",
    },
    {
      title: "Junior Web Developer",
      organization: "Pyramid Soft",
      start_date: "2025-06",
      end_date: "2025-08",
      description:
        "Built internal analytics dashboards with React, TypeScript, and PostgreSQL, reducing manual reporting time by 35%.",
    },
  ],
  skills: ["Python", "TypeScript", "SQL", "Machine Learning", "PyTorch", "React", "PostgreSQL"],
  languages: [
    { language: "Arabic", cefr: "C2" },
    { language: "English", cefr: "C1" },
  ],
  additional: [
    {
      type: "certificate",
      title: "IELTS Academic — Band 7.0",
      date: "2025-11",
      description: "Overall C1 proficiency verified for graduate study.",
    },
    {
      type: "achievement",
      title: "Dean's Honors List",
      date: "2025-05",
      description: "Recognized for ranking in the top 10% of the Computer Science cohort.",
    },
    {
      type: "reference",
      name: "Dr. Tarek Mansour",
      role: "Associate Professor of Computer Science",
      organization: "Cairo University",
    },
  ],
};

const SWE_CV_CONTENT: CvContent = {
  personal: {
    full_name: "Nour Hassan",
    email: "demo.student@sims.test",
    phone: "+20 100 555 0148",
    location: "Cairo, Egypt",
    summary:
      "Software engineering candidate experienced in React, TypeScript, Python, and PostgreSQL, eager to ship reliable web applications at scale.",
  },
  education: [
    {
      institution: "Cairo University",
      degree: "B.Sc. in Computer Science",
      start_date: "2022-09",
      end_date: "2026-06",
      details: "GPA: 3.4 / 4.0.",
    },
  ],
  experience: [
    {
      title: "Junior Web Developer",
      organization: "Pyramid Soft",
      start_date: "2025-06",
      end_date: "2025-08",
      description: "Designed and implemented client-facing React dashboards backed by PostgreSQL APIs.",
    },
  ],
  skills: ["TypeScript", "React", "Next.js", "Python", "SQL", "Git"],
  languages: [
    { language: "Arabic", cefr: "C2" },
    { language: "English", cefr: "C1" },
  ],
  additional: [
    {
      type: "other",
      title: "Open-Source Contributor — EduTools",
      date: "2026-01",
      description: "Contributed accessibility fixes and unit tests for a student study planner.",
    },
  ],
};

const GATES_LETTER_CONTENT: LetterContent = {
  field: "computer_science",
  answers: {
    q1: "Gates Cambridge Scholarship at the Gates Cambridge Trust",
    q2: "Specialize in applied machine learning for accessible educational tools",
    q3: "Undergraduate research on Arabic text classification at Cairo University AI Lab",
  },
  text: [
    "Dear Gates Cambridge Trust Selection Committee,",
    "",
    "I am writing to apply for the Gates Cambridge Scholarship in Computer Science. During my undergraduate studies at Cairo University, where I maintained a 3.4/4.0 GPA, I combined rigorous systems coursework with hands-on research in applied machine learning.",
    "",
    "As an Undergraduate Research Assistant at the Cairo University AI Lab, I benchmarked text classification models on Arabic news datasets, while my software internship at Pyramid Soft strengthened my ability to turn models and data pipelines into dependable user-facing software.",
    "",
    "With the support of the Gates Cambridge Trust, I aim to pursue graduate research on accessible educational technology and bring practical AI tools back to underserved classrooms.",
    "",
    "Sincerely,",
    "Nour Hassan",
  ].join("\n"),
};

export const SEED_DOCUMENTS: Document[] = [
  // Package 1: Gates Cambridge Scholarship (cv, motivation_letter, transcript — complete!)
  {
    id: docId(1),
    user_id: DEMO_USER.id,
    package_id: pkgId(1),
    doc_type: "cv",
    source: "generated",
    title: "Academic CV — Machine Learning",
    storage_path: null,
    file_size: null,
    extracted_text: null,
    content: ACADEMIC_CV_CONTENT,
    created_at: "2026-12-03T10:00:00.000Z",
    updated_at: "2026-12-10T14:00:00.000Z",
  },
  {
    id: docId(2),
    user_id: DEMO_USER.id,
    package_id: pkgId(1),
    doc_type: "motivation_letter",
    source: "generated",
    title: "Gates Cambridge Motivation Letter",
    storage_path: null,
    file_size: null,
    extracted_text: null,
    content: GATES_LETTER_CONTENT,
    created_at: "2026-12-04T15:30:00.000Z",
    updated_at: "2026-12-09T11:20:00.000Z",
  },
  {
    id: docId(3),
    user_id: DEMO_USER.id,
    package_id: pkgId(1),
    doc_type: "transcript",
    source: "uploaded",
    title: "Cairo_University_Transcript.pdf",
    storage_path: `${DEMO_USER.id}/seed-transcript-orion.pdf`,
    file_size: 248320,
    extracted_text:
      "Cairo University Faculty of Computers and Artificial Intelligence. Student: Nour Hassan. Cumulative GPA: 3.40 / 4.00. Completed credits: 118.",
    content: null,
    created_at: "2026-12-05T09:15:00.000Z",
    updated_at: "2026-12-05T09:15:00.000Z",
  },

  // Package 2: Google Student Internships (cv attached; missing transcript)
  {
    id: docId(4),
    user_id: DEMO_USER.id,
    package_id: pkgId(2),
    doc_type: "cv",
    source: "generated",
    title: "Software Engineering CV",
    storage_path: null,
    file_size: null,
    extracted_text: null,
    content: SWE_CV_CONTENT,
    created_at: "2026-12-06T12:00:00.000Z",
    updated_at: "2026-12-11T16:40:00.000Z",
  },

  // Package 3: CERN Summer Student Programme (uploaded motivation_letter + language_certificate; missing cv)
  {
    id: docId(5),
    user_id: DEMO_USER.id,
    package_id: pkgId(3),
    doc_type: "motivation_letter",
    source: "uploaded",
    title: "CERN_Cover_Letter.pdf",
    storage_path: `${DEMO_USER.id}/seed-northwind-letter.pdf`,
    file_size: 142080,
    extracted_text:
      "Dear CERN Summer Student Programme Team, I am applying for the CERN Summer Student Programme. With experience in Python, SQL, and ML model evaluation, I look forward to contributing to the programme's projects.",
    content: null,
    created_at: "2026-12-08T09:00:00.000Z",
    updated_at: "2026-12-08T09:00:00.000Z",
  },
  {
    id: docId(6),
    user_id: DEMO_USER.id,
    package_id: pkgId(3),
    doc_type: "language_certificate",
    source: "uploaded",
    title: "IELTS_Score_Report.pdf",
    storage_path: `${DEMO_USER.id}/seed-ielts-cert.pdf`,
    file_size: 315400,
    extracted_text:
      "IELTS Academic Test Report Form. Candidate: Nour Hassan. Overall Band Score: 7.0 (CEFR C1). Listening 7.5, Reading 7.0, Writing 6.5, Speaking 7.0.",
    content: null,
    created_at: "2026-12-09T10:20:00.000Z",
    updated_at: "2026-12-09T10:20:00.000Z",
  },

  // Package 4: Stipendium Hungaricum (passport + transcript; missing motivation_letter & language_certificate)
  {
    id: docId(7),
    user_id: DEMO_USER.id,
    package_id: pkgId(4),
    doc_type: "passport",
    source: "uploaded",
    title: "Passport_Bio_Page.pdf",
    storage_path: `${DEMO_USER.id}/seed-passport.pdf`,
    file_size: 412160,
    extracted_text:
      "Arab Republic of Egypt Passport. Holder: Nour Hassan. Nationality: Egyptian. Valid through 2030.",
    content: null,
    created_at: "2026-12-10T14:00:00.000Z",
    updated_at: "2026-12-10T14:00:00.000Z",
  },
  {
    id: docId(8),
    user_id: DEMO_USER.id,
    package_id: pkgId(4),
    doc_type: "transcript",
    source: "uploaded",
    title: "Official_Transcript_2026.pdf",
    storage_path: `${DEMO_USER.id}/seed-transcript-horizon.pdf`,
    file_size: 265900,
    extracted_text:
      "Cairo University Official Academic Record. Student: Nour Hassan. GPA: 3.40 / 4.00.",
    content: null,
    created_at: "2026-12-11T11:45:00.000Z",
    updated_at: "2026-12-11T11:45:00.000Z",
  },

  // Unassigned workspace documents (ready to attach to any package)
  {
    id: docId(9),
    user_id: DEMO_USER.id,
    package_id: null,
    doc_type: "recommendation_letter",
    source: "uploaded",
    title: "Recommendation_Dr_Mansour.pdf",
    storage_path: `${DEMO_USER.id}/seed-rec-mansour.pdf`,
    file_size: 189440,
    extracted_text:
      "To Whom It May Concern, I strongly recommend Nour Hassan for graduate fellowships and technical internships based on her work in our AI Lab.",
    content: null,
    created_at: "2026-12-12T15:00:00.000Z",
    updated_at: "2026-12-12T15:00:00.000Z",
  },
];
