import { z } from "zod";
import {
  CEFR_LEVELS,
  EDUCATION_LEVELS,
  EXPERIENCE_TYPES,
  FIELDS,
  TARGET_LEVELS,
} from "@/lib/enums";

const languageEntrySchema = z.object({
  language: z.string().trim().min(1, "Language name is required"),
  cefr: z.enum(CEFR_LEVELS),
  test: z.string().trim().optional(),
  score: z.string().trim().optional(),
});

const experienceSchema = z
  .object({
    type: z.enum(EXPERIENCE_TYPES),
    title: z.string().trim().min(1, "Title is required"),
    organization: z.string().trim().min(1, "Organization is required"),
    start_date: z.string().trim().optional(),
    end_date: z.string().trim().optional(),
    description: z.string().trim().optional(),
  })
  .superRefine((exp, ctx) => {
    if (exp.start_date && exp.end_date && exp.end_date < exp.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "End date cannot be earlier than start date",
      });
    }
  });

export const profileFormSchema = z
  .object({
    full_name: z.string().trim().optional(),
    nationality: z.string().trim().min(1, "Nationality is required"),
    current_level: z.enum(EDUCATION_LEVELS, {
      error: "Current education level is required",
    }),
    target_level: z.enum(TARGET_LEVELS, {
      error: "Target education level is required",
    }),
    intended_field: z.enum(FIELDS, {
      error: "Intended field of study is required",
    }),
    grade_avg: z
      .number({ error: "Grade average is required" })
      .refine(Number.isFinite, "Grade average must be a valid number")
      .min(0, "Grade average cannot be negative"),
    grade_scale: z
      .number({ error: "Grade scale is required" })
      .refine(Number.isFinite, "Grade scale must be a valid number")
      .gt(0, "Grade scale must be greater than 0"),
    languages: z.array(languageEntrySchema),
    skills: z.array(z.string().trim().min(1)),
    experiences: z.array(experienceSchema),
    career_objective: z.string().trim().optional(),
    preferred_countries: z.array(z.string().trim().min(1)),
  })
  .superRefine((data, ctx) => {
    if (data.grade_avg > data.grade_scale) {
      ctx.addIssue({
        code: "custom",
        path: ["grade_avg"],
        message: "Grade average cannot exceed grade scale",
      });
    }
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
