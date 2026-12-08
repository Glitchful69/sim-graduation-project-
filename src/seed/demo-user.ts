// OWNER: Person 1. Demo student used in mock mode. Produces a mix of Eligible /
// Needs more information / Not Compatible results against seed/opportunities.ts.
import type { Profile } from "@/types";

export const DEMO_USER = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "demo.student@sims.test",
  full_name: "Nour Hassan",
};

export const DEMO_PROFILE: Profile = {
  id: DEMO_USER.id,
  full_name: DEMO_USER.full_name,
  email: DEMO_USER.email,
  nationality: "Egypt",
  current_level: "bachelor",
  target_level: "master",
  intended_field: "computer_science",
  grade_avg: 3.4,
  grade_scale: 4.0,
  languages: [
    { language: "Arabic", cefr: "C2" },
    { language: "English", cefr: "C1", test: "IELTS", score: "7.0" },
  ],
  skills: ["Python", "TypeScript", "SQL", "Machine Learning", "Teamwork"],
  experiences: [
    {
      type: "internship",
      title: "Junior Web Developer",
      organization: "Pyramid Soft",
      start_date: "2025-06-01",
      end_date: "2025-08-31",
      description: "Built internal dashboards with React and PostgreSQL.",
    },
    {
      type: "research",
      title: "Undergraduate Research Assistant",
      organization: "Cairo University, AI Lab",
      start_date: "2025-09-01",
      end_date: "2026-05-31",
      description: "Helped evaluate text classification models for Arabic news.",
    },
  ],
  career_objective:
    "I want to specialise in applied machine learning and build tools that make education more accessible.",
  preferred_countries: ["Germany", "Netherlands", "Canada"],
  created_at: "2026-09-01T10:00:00.000Z",
  updated_at: "2026-12-01T10:00:00.000Z",
};
