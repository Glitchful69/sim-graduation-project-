import type { Profile } from "@/types";
import { DEMO_PROFILE } from "./demo-user";

export const PROFILE_SAMPLES: Profile[] = [
  DEMO_PROFILE,
  {
    id: "22222222-2222-4222-8222-222222222222",
    full_name: "Youssef Karim",
    email: "youssef.karim@sims.test",
    nationality: "Jordan",
    current_level: "high_school",
    target_level: "bachelor",
    intended_field: "computer_science",
    grade_avg: 92,
    grade_scale: 100,
    languages: [
      { language: "Arabic", cefr: "C2" },
      { language: "English", cefr: "B2", test: "IELTS", score: "6.5" },
    ],
    skills: ["Python", "HTML/CSS", "Problem Solving"],
    experiences: [
      {
        type: "volunteering",
        title: "Peer Coding Mentor",
        organization: "Amman Youth Tech Club",
        start_date: "2025-10-01",
        end_date: "2026-06-01",
        description: "Guided middle-school students through introductory Python workshops.",
      },
    ],
    career_objective:
      "Pursue a Bachelor's in Computer Science and develop accessible civic software tools.",
    preferred_countries: ["Germany", "United Kingdom", "Canada"],
    created_at: "2026-10-01T08:00:00.000Z",
    updated_at: "2026-11-20T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    full_name: "Maya Al-Zahrani",
    email: "maya.z@sims.test",
    nationality: null,
    current_level: null,
    target_level: null,
    intended_field: null,
    grade_avg: null,
    grade_scale: null,
    languages: [],
    skills: [],
    experiences: [],
    career_objective: null,
    preferred_countries: [],
    created_at: "2026-12-01T12:00:00.000Z",
    updated_at: "2026-12-01T12:00:00.000Z",
  },
];
