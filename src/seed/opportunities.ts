// OWNER: Person 1. 18 sample opportunities (official_url values are placeholders).
// Same data is exported to scripts/seed-opportunities.sql (run `npm run seed:sql`).
import type { DocType } from "@/lib/enums";
import type { Opportunity } from "@/types";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const CREATED = "2026-11-01T09:00:00.000Z";
const docs = (...d: DocType[]) => d;

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: id(1), type: "scholarship", title: "Global Excellence Master's Scholarship", organization: "Orion Foundation",
    academic_level: "master", field: "computer_science", deadline: "2027-01-20",
    mandatory_requirements: [
      { kind: "min_grade", value: 3.0, scale: 4.0 },
      { kind: "language", language: "English", min_cefr: "B2" },
    ],
    required_documents: docs("cv", "motivation_letter", "transcript"),
    preferred_qualifications: [{ label: "Research experience" }],
    official_url: "https://example.org/orion-excellence", created_at: CREATED,
  },
  {
    id: id(2), type: "scholarship", title: "Digital Futures Fellowship", organization: "Nordic Tech Council",
    academic_level: "master", field: "computer_science", deadline: "2027-02-10",
    mandatory_requirements: [
      { kind: "min_grade", value: 3.7, scale: 4.0 },
      { kind: "language", language: "English", min_cefr: "C1" },
    ],
    required_documents: docs("cv", "motivation_letter", "transcript", "recommendation_letter"),
    preferred_qualifications: [{ label: "Open-source contributions" }],
    official_url: "https://example.org/digital-futures", created_at: CREATED,
  },
  {
    id: id(3), type: "internship", title: "Software Engineering Summer Internship", organization: "Helix Labs",
    academic_level: "master", field: "computer_science", deadline: "2027-03-01",
    mandatory_requirements: [{ kind: "language", language: "English", min_cefr: "B2" }],
    required_documents: docs("cv", "motivation_letter"),
    preferred_qualifications: [{ label: "TypeScript or Python" }],
    official_url: "https://example.org/helix-swe-intern", created_at: CREATED,
  },
  {
    id: id(4), type: "scholarship", title: "Engineering Leaders Scholarship", organization: "Atlas University",
    academic_level: "master", field: "engineering", deadline: "2027-02-28",
    mandatory_requirements: [
      { kind: "min_grade", value: 75, scale: 100 },
      { kind: "language", language: "English", min_cefr: "B2" },
    ],
    required_documents: docs("cv", "motivation_letter", "transcript"),
    preferred_qualifications: [],
    official_url: "https://example.org/atlas-engineering", created_at: CREATED,
  },
  {
    id: id(5), type: "scholarship", title: "European Mobility Grant", organization: "EU Study Fund",
    academic_level: "master", field: "general", deadline: "2027-03-15",
    mandatory_requirements: [{ kind: "language", language: "German", min_cefr: "B1" }],
    required_documents: docs("cv", "motivation_letter", "passport"),
    preferred_qualifications: [{ label: "Prior study abroad" }],
    official_url: "https://example.org/eu-mobility", created_at: CREATED,
  },
  {
    id: id(6), type: "scholarship", title: "Medical Research Scholarship", organization: "Meridian Health Trust",
    academic_level: "master", field: "medicine", deadline: "2027-04-01",
    mandatory_requirements: [{ kind: "language", language: "English", min_cefr: "B2" }],
    required_documents: docs("cv", "motivation_letter", "transcript"),
    preferred_qualifications: [],
    official_url: "https://example.org/meridian-medical", created_at: CREATED,
  },
  {
    id: id(7), type: "scholarship", title: "Bachelor's Merit Award", organization: "Cedar Education Fund",
    academic_level: "bachelor", field: "general", deadline: "2027-02-05",
    mandatory_requirements: [{ kind: "current_level", allowed: ["high_school"] }],
    required_documents: docs("cv", "transcript"),
    preferred_qualifications: [],
    official_url: "https://example.org/cedar-merit", created_at: CREATED,
  },
  {
    id: id(8), type: "scholarship", title: "AI Doctoral Scholarship", organization: "Lumen Institute",
    academic_level: "phd", field: "computer_science", deadline: "2027-05-01",
    mandatory_requirements: [
      { kind: "current_level", allowed: ["master", "phd"] },
      { kind: "min_grade", value: 3.5, scale: 4.0 },
      { kind: "language", language: "English", min_cefr: "C1" },
    ],
    required_documents: docs("cv", "motivation_letter", "transcript", "recommendation_letter"),
    preferred_qualifications: [{ label: "Publications" }],
    official_url: "https://example.org/lumen-phd", created_at: CREATED,
  },
  {
    id: id(9), type: "internship", title: "Data Science Internship", organization: "Northwind Analytics",
    academic_level: "master", field: "computer_science", deadline: "2027-01-31",
    mandatory_requirements: [
      { kind: "language", language: "English", min_cefr: "B2" },
      { kind: "nationality", allowed: ["Egypt", "Jordan", "Morocco", "Tunisia"] },
    ],
    required_documents: docs("cv", "motivation_letter"),
    preferred_qualifications: [{ label: "SQL and Python" }],
    official_url: "https://example.org/northwind-ds", created_at: CREATED,
  },
  {
    id: id(10), type: "internship", title: "Business Analytics Internship", organization: "Crestline Consulting",
    academic_level: "master", field: "business", deadline: "2027-02-15",
    mandatory_requirements: [{ kind: "language", language: "English", min_cefr: "B2" }],
    required_documents: docs("cv", "motivation_letter"),
    preferred_qualifications: [],
    official_url: "https://example.org/crestline-ba", created_at: CREATED,
  },
  {
    id: id(11), type: "scholarship", title: "Sustainable Energy Scholarship", organization: "Greenwave Foundation",
    academic_level: "master", field: "engineering", deadline: "2027-03-31",
    mandatory_requirements: [{ kind: "min_grade", value: 3.2, scale: 4.0 }],
    required_documents: docs("cv", "motivation_letter", "transcript"),
    preferred_qualifications: [{ label: "Interest in renewable energy" }],
    official_url: "https://example.org/greenwave-energy", created_at: CREATED,
  },
  {
    id: id(12), type: "scholarship", title: "Humanities Global Scholars", organization: "Alder Trust",
    academic_level: "master", field: "social_sciences_humanities", deadline: "2027-04-15",
    mandatory_requirements: [{ kind: "language", language: "English", min_cefr: "C1" }],
    required_documents: docs("cv", "motivation_letter", "recommendation_letter"),
    preferred_qualifications: [],
    official_url: "https://example.org/alder-humanities", created_at: CREATED,
  },
  {
    id: id(13), type: "internship", title: "Research Internship in Natural Sciences", organization: "Quanta Research Centre",
    academic_level: "bachelor", field: "natural_sciences", deadline: "2027-05-15",
    mandatory_requirements: [{ kind: "language", language: "English", min_cefr: "B1" }],
    required_documents: docs("cv", "transcript"),
    preferred_qualifications: [],
    official_url: "https://example.org/quanta-intern", created_at: CREATED,
  },
  {
    id: id(14), type: "scholarship", title: "Undergraduate Computing Scholarship", organization: "BrightPath Fund",
    academic_level: "bachelor", field: "computer_science", deadline: "2027-06-01",
    mandatory_requirements: [{ kind: "current_level", allowed: ["high_school"] }],
    required_documents: docs("cv", "motivation_letter", "transcript"),
    preferred_qualifications: [],
    official_url: "https://example.org/brightpath-computing", created_at: CREATED,
  },
  {
    id: id(15), type: "internship", title: "Cybersecurity Internship", organization: "Shieldwork",
    academic_level: "master", field: "computer_science", deadline: "2027-04-30",
    mandatory_requirements: [
      { kind: "min_grade", value: 3.0, scale: 4.0 },
      { kind: "language", language: "English", min_cefr: "B2" },
    ],
    required_documents: docs("cv", "motivation_letter", "passport"),
    preferred_qualifications: [{ label: "Security coursework" }],
    official_url: "https://example.org/shieldwork-intern", created_at: CREATED,
  },
  {
    id: id(16), type: "scholarship", title: "Africa & Middle East Leaders Scholarship", organization: "Horizon Fund",
    academic_level: "master", field: "general", deadline: "2027-06-15",
    mandatory_requirements: [
      { kind: "nationality", allowed: ["Egypt", "Kenya", "Nigeria", "Jordan", "Lebanon"] },
      { kind: "min_grade", value: 3.0, scale: 4.0 },
    ],
    required_documents: docs("cv", "motivation_letter", "transcript", "passport"),
    preferred_qualifications: [{ label: "Community leadership" }],
    official_url: "https://example.org/horizon-leaders", created_at: CREATED,
  },
  // ---- Expired (kept to test automatic exclusion) ----
  {
    id: id(17), type: "scholarship", title: "Autumn Master's Scholarship", organization: "Orion Foundation",
    academic_level: "master", field: "computer_science", deadline: "2026-10-15",
    mandatory_requirements: [{ kind: "language", language: "English", min_cefr: "B2" }],
    required_documents: docs("cv", "motivation_letter"),
    preferred_qualifications: [],
    official_url: "https://example.org/orion-autumn", created_at: CREATED,
  },
  {
    id: id(18), type: "internship", title: "Winter Internship Programme", organization: "Helix Labs",
    academic_level: "master", field: "computer_science", deadline: "2026-11-20",
    mandatory_requirements: [{ kind: "language", language: "English", min_cefr: "B2" }],
    required_documents: docs("cv"),
    preferred_qualifications: [],
    official_url: "https://example.org/helix-winter", created_at: CREATED,
  },
];
