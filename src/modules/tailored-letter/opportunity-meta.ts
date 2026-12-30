import { EDUCATION_LEVEL_LABELS, EXPERIENCE_TYPE_LABELS, FIELD_LABELS } from "@/lib/enums";
import { formatGrade } from "@/lib/p3/eligibility";
import type { Opportunity, Profile } from "@/types";

const COUNTRY_RULES: Array<{ test: RegExp; country: string }> = [
  { test: /\b(fulbright|stanford|knight-hennessy)\b/i, country: "United States" },
  { test: /\b(chevening|commonwealth|cambridge|oxford|uk fcdo|united kingdom)\b/i, country: "United Kingdom" },
  { test: /\b(eth zurich|epfl|swiss|cern|lausanne|zurich)\b/i, country: "Switzerland" },
  { test: /\b(daad|max planck|mpi-sws|desy|germany|german)\b/i, country: "Germany" },
  { test: /\b(swedish|sweden|karolinska)\b/i, country: "Sweden" },
  { test: /\b(hungaricum|hungary)\b/i, country: "Hungary" },
  { test: /\b(türkiye|turkey|turkiye|koç university|tübitak|tubitak|ytb)\b/i, country: "Türkiye" },
  { test: /\b(france|french|campus france|sciences po|boutmy)\b/i, country: "France" },
  { test: /\b(italy|italian|maeci)\b/i, country: "Italy" },
  { test: /\b(netherlands|dutch|nuffic|holland|nl scholarship)\b/i, country: "Netherlands" },
  { test: /\b(korea|korean|kaist|niied|gks)\b/i, country: "South Korea" },
  { test: /\b(japan|japanese|mext|oist|okinawa|nii|tokyo)\b/i, country: "Japan" },
  { test: /\b(china|chinese|tsinghua|schwarzman)\b/i, country: "China" },
  { test: /\b(australia|australian|dfat)\b/i, country: "Australia" },
  { test: /\b(toronto|canada|canadian|pearson)\b/i, country: "Canada" },
  { test: /\b(kaust|saudi)\b/i, country: "Saudi Arabia" },
  { test: /\b(mbzuai|united arab emirates|uae|abu dhabi)\b/i, country: "United Arab Emirates" },
  { test: /\b(erasmus|marie skłodowska|msca|european commission|jean monnet)\b/i, country: "European Union" },
];

/**
 * Derives the host country or region for an opportunity from its title, organization, and URL.
 * Special cases (e.g. Fulbright programs, Jean Monnet, World Bank) are checked in priority order.
 */
export function inferOpportunityCountry(opp: Pick<Opportunity, "title" | "organization" | "official_url">): string {
  const haystack = `${opp.title} ${opp.organization}`;
  if (/\bworld bank\b/i.test(haystack)) return "Global / Participating Universities";
  if (/\bjean monnet\b/i.test(haystack)) return "European Union";
  if (/\bfulbright\b/i.test(haystack)) return "United States";

  for (const rule of COUNTRY_RULES) {
    if (rule.test.test(haystack)) return rule.country;
  }

  const url = opp.official_url.toLowerCase();
  if (url.includes(".ac.uk") || url.includes(".gov.uk")) return "United Kingdom";
  if (url.includes(".ch/")) return "Switzerland";
  if (url.includes(".de/")) return "Germany";
  if (url.includes(".jp/")) return "Japan";
  if (url.includes(".kr/")) return "South Korea";
  if (url.includes(".fr/")) return "France";
  if (url.includes(".it/")) return "Italy";
  if (url.includes(".se/")) return "Sweden";
  if (url.includes(".hu/")) return "Hungary";
  if (url.includes(".au/")) return "Australia";
  if (url.includes(".ca/")) return "Canada";
  if (url.includes(".sa/")) return "Saudi Arabia";
  if (url.includes(".ae/")) return "United Arab Emirates";
  if (url.includes(".tr/")) return "Türkiye";

  return "Global / Multiple";
}

/** Human-readable mandatory requirements list for context display and AI prompting. */
export function extractKeyRequirements(opp: Opportunity): string[] {
  const out: string[] = [];
  for (const req of opp.mandatory_requirements ?? []) {
    switch (req.kind) {
      case "min_grade":
        out.push(`Minimum grade: ${formatGrade(req.value)}/${formatGrade(req.scale)}`);
        break;
      case "language":
        out.push(`${req.language} proficiency: ${req.min_cefr} or above`);
        break;
      case "current_level": {
        const levels = req.allowed.map((l) => EDUCATION_LEVEL_LABELS[l] ?? l).join(" or ");
        out.push(`Current education level: ${levels}`);
        break;
      }
      case "nationality": {
        const allowed = req.allowed.filter((a) => a.trim());
        if (allowed.length > 0 && allowed.length <= 3) {
          out.push(`Eligible nationality: ${allowed.join(", ")}`);
        } else if (allowed.length > 3) {
          out.push(`Eligible nationalities: ${allowed.length} designated countries`);
        }
        break;
      }
    }
  }
  return out;
}

/** Safely extracts string labels from opportunity.preferred_qualifications (JSONB unknown[]). */
export function extractPreferredQualifications(opp: Opportunity): string[] {
  if (!Array.isArray(opp.preferred_qualifications)) return [];
  const items: string[] = [];
  for (const entry of opp.preferred_qualifications) {
    if (typeof entry === "string" && entry.trim()) {
      items.push(entry.trim());
    } else if (entry && typeof entry === "object" && "label" in entry && typeof entry.label === "string" && entry.label.trim()) {
      items.push(entry.label.trim());
    }
  }
  return items;
}

export interface ProfileFormFields {
  fullName: string;
  university: string;
  major: string;
  gpa: string;
  skillsAndProjects: string;
}

/** Pre-populates editable form inputs from the logged-in user's saved profile without inventing anything. */
export function buildInitialProfileFields(profile: Profile | null): ProfileFormFields {
  if (!profile) {
    return { fullName: "", university: "", major: "", gpa: "", skillsAndProjects: "" };
  }

  const gpa =
    profile.grade_avg !== null && profile.grade_scale !== null
      ? `${formatGrade(profile.grade_avg)} / ${formatGrade(profile.grade_scale)}`
      : "";

  const lines: string[] = [];
  if (profile.skills?.length) {
    lines.push(`Skills: ${profile.skills.join(", ")}`);
  }
  for (const exp of profile.experiences ?? []) {
    const kind = EXPERIENCE_TYPE_LABELS[exp.type] ?? exp.type;
    const dates = exp.start_date ? ` (${exp.start_date.slice(0, 7)} – ${exp.end_date ? exp.end_date.slice(0, 7) : "present"})` : "";
    const desc = exp.description?.trim() ? `: ${exp.description.trim()}` : "";
    lines.push(`${kind} — ${exp.title} at ${exp.organization}${dates}${desc}`);
  }

  return {
    fullName: profile.full_name?.trim() ?? "",
    university: "",
    major: profile.intended_field ? FIELD_LABELS[profile.intended_field] : "",
    gpa,
    skillsAndProjects: lines.join("\n"),
  };
}

export function formatProfileLanguages(profile: Profile | null): string[] {
  if (!profile?.languages?.length) return [];
  return profile.languages
    .filter((l) => l.language?.trim())
    .map((l) => {
      const extra = l.test && l.score ? ` (${l.test} ${l.score})` : l.test ? ` (${l.test})` : "";
      return `${l.language.trim()} ${l.cefr}${extra}`;
    });
}

export function slugifyFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "opportunity";
}
