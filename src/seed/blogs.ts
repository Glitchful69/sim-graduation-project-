import type { Blog } from "@/types";

function makeCoverSvg(title: string, category: string, from: string, to: string): string {
  const safeCategory = category.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeTitle = title.slice(0, 42).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1040" cy="120" r="220" fill="rgba(255,255,255,0.08)"/>
  <circle cx="180" cy="540" r="180" fill="rgba(255,255,255,0.06)"/>
  <rect x="80" y="90" width="220" height="40" rx="20" fill="rgba(255,255,255,0.18)"/>
  <text x="190" y="116" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="600" fill="#ffffff" text-anchor="middle">${safeCategory}</text>
  <text x="80" y="340" font-family="system-ui, -apple-system, sans-serif" font-size="48" font-weight="700" fill="#ffffff">${safeTitle}</text>
  <text x="80" y="405" font-family="system-ui, -apple-system, sans-serif" font-size="22" fill="rgba(255,255,255,0.85)">SIMS Student Resource Guide</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const CREATED = "2026-11-10T09:00:00.000Z";

export const BLOGS: Blog[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    slug: "how-to-plan-a-winning-masters-scholarship-timeline",
    title: "How to Plan a Winning Master's Scholarship Timeline",
    cover_image: makeCoverSvg("Scholarship Timeline Guide", "Scholarship Tips", "#312e81", "#4f46e5"),
    category: "Scholarship Tips",
    author: "Dr. Amira El-Sayed",
    published_at: "2026-12-05",
    opportunity_id: "00000000-0000-4000-8000-000000000001",
    created_at: CREATED,
    sources: [
      { label: "Orion Foundation — Global Excellence Master's Scholarship", url: "https://example.org/orion-excellence" },
      { label: "DAAD Study & Scholarship Planning Guide", url: "https://www.daad.de/en/" },
    ],
    content: `## Why Starting Early Changes Everything

Most competitive Master's scholarships close between December and March for the following academic year. Students who begin preparing three to four months ahead rarely miss required documents or settle for rushed recommendation letters.

Instead of treating every deadline as a last-minute sprint, break your preparation into clear monthly milestones. That structure protects your academic grades while giving each application the polish selection committees look for.

## Six Months Before the Deadline

Start by auditing your academic profile honestly. Confirm your current GPA on the scale requested by target programs, check whether your English or host-language proficiency test is still valid, and shortlist programs that genuinely match your intended field.

- Verify minimum GPA and CEFR language thresholds before investing weeks into an essay.
- Book standardized tests such as IELTS or TOEFL early so retake slots remain available if needed.
- Gather official transcripts and check whether certified translations are required.

## Three Months Before the Deadline

Once your shortlist is locked, reach out to two or three professors or supervisors who know your work well. Share a concise summary of your academic goals, your latest CV, and the exact deadline for each program.

Draft your motivation letter early so you have time to step away and revise it with fresh eyes. Focus on concrete projects, research questions, and how the program bridges your past experience with your future direction.

## Final Two Weeks

Use the last fourteen days strictly for quality control rather than first drafts:

1. Check every PDF upload for legibility and file-size limits.
2. Confirm that dates and job titles match across your CV, transcript, and application form.
3. Submit at least 48 hours before the portal closes to avoid server timeouts.

A calm, repeatable workflow turns an overwhelming scholarship season into a manageable checklist.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    slug: "understanding-gpa-scales-and-eligibility-requirements",
    title: "Understanding GPA Scales and Eligibility Requirements",
    cover_image: makeCoverSvg("GPA Scales & Eligibility", "Scholarship Tips", "#1e3a8a", "#0284c7"),
    category: "Scholarship Tips",
    author: "Tariq Mansour",
    published_at: "2026-11-28",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "European Credit Transfer and Accumulation System (ECTS)", url: "https://education.ec.europa.eu/" },
      { label: "WES Grade Conversion Overview", url: "https://www.wes.org/" },
    ],
    content: `## Why Grade Conversion Causes Confusion

Universities around the world use vastly different grading scales: 4.0 in North America, 5.0 or 100 in parts of the Middle East and Asia, 10 in the Netherlands, and 20 in France and North Africa. Simply dividing two numbers rarely tells the full story because passing thresholds and top-grade distributions differ across institutions.

## Avoid Guessing Your Converted GPA

Many applicants mistakenly convert a 100-point or 20-point average into a 4.0 GPA using rough linear formulas. Selection committees prefer that you report your official grade average alongside your official scale unless an application portal explicitly mandates a specific conversion table.

If an opportunity lists a minimum requirement on a different scale from your transcript, look for official equivalency tables published by the host university or national credential agency. When no official conversion is published, mark the requirement for verification and contact the admissions office before assuming you are ineligible.

## What Else Counts as Mandatory Eligibility

Grade thresholds are only one part of a compatibility check. Before spending hours tailoring documents, verify all four mandatory gates:

- **Target academic level**: Ensure you are applying for the degree level the call funds.
- **Current education level**: Some awards strictly require you to still be enrolled or to have already graduated.
- **Language proficiency**: Check both the minimum CEFR tier (such as B2 or C1) and whether an official test score is mandatory at application time.
- **Nationality or residency rules**: Regional mobility grants often restrict eligibility to specific countries.

Checking these rules up front saves your energy for opportunities where you genuinely qualify.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    slug: "writing-a-technical-cv-for-software-internships",
    title: "Writing a Technical CV for Software Internships",
    cover_image: makeCoverSvg("Technical CV Guide", "CV Writing", "#0f766e", "#0d9488"),
    category: "CV Writing",
    author: "Lina Haddad",
    published_at: "2026-12-01",
    opportunity_id: "00000000-0000-4000-8000-000000000003",
    created_at: CREATED,
    sources: [
      { label: "Helix Labs — Software Engineering Summer Internship", url: "https://example.org/helix-swe-intern" },
      { label: "ACM Career & Technical Resume Advice", url: "https://www.acm.org/" },
    ],
    content: `## Keep It Scannable in Under 30 Seconds

Engineering recruiters and internship reviewers often screen dozens of student CVs in a single sitting. A clean, single-column text layout without decorative charts or clutter helps reviewers find your education, technical skills, and project impact immediately.

Limit your student CV to one page whenever possible, or two pages only if you have substantial research publications and multi-year work history. Every line should earn its space.

## Lead With Action and Measurable Impact

Avoid vague descriptions like "Worked on backend web tasks." Instead, pair a strong verb with the technology used and the outcome delivered:

- *Built internal analytics dashboards using React and PostgreSQL, reducing manual weekly reporting time by 40%.*
- *Implemented automated integration tests for REST endpoints in TypeScript, catching regressions prior to staging deploys.*

Even course projects and hackathon builds become compelling when you explain the problem, your specific role, and the result.

## Group Skills Honestly

List programming languages, frameworks, and tools in clear categories—and include only technologies you could comfortably discuss in a 15-minute technical interview. Mentioning your spoken languages with their CEFR level (such as English C1) is equally valuable for international teams.

## Proofread Before Exporting to PDF

Export your CV as a clean, selectable PDF rather than an image scan so automated parsers and reviewers can read every line effortlessly. Double-check dates, consistent verb tenses, and clickable links before attaching it to your application package.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    slug: "academic-cv-vs-industry-cv-key-differences",
    title: "Academic CV vs. Industry CV: Key Differences",
    cover_image: makeCoverSvg("Academic vs Industry CV", "CV Writing", "#115e59", "#059669"),
    category: "CV Writing",
    author: "Dr. Amira El-Sayed",
    published_at: "2026-11-18",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "Harvard FAS Academic & Industry Resume Guide", url: "https://careerservices.fas.harvard.edu/" },
    ],
    content: `## Two Audiences, Two Priorities

Students applying simultaneously for research scholarships and corporate internships often send the exact same CV to both. While both documents summarize your background, admissions professors and industry hiring managers scan for very different signals.

## What Scholarship and Research Committees Prioritize

Academic reviewers care deeply about intellectual curiosity, coursework rigor, research methodology, and mentorship potential. On an academic CV:

- Place **Education** at the top, including thesis topics, relevant advanced modules, and academic honors.
- Highlight **Research Experience** with clear descriptions of datasets, lab methods, or evaluation metrics.
- Use an **Additional** section for academic references, conference posters, or scholarly awards.

## What Internship Hiring Managers Prioritize

Industry reviewers want evidence that you can ship reliable work, collaborate with a team, and ramp up quickly in a production environment:

- Feature **Experience** and hands-on **Projects** prominently alongside a concise **Skills** block.
- Emphasize deliverables, system scale, user impact, and collaboration tools.
- Keep formatting compact and outcome-driven, omitting high school details once you are partway through university.

## Maintain One Structured Profile, Export Tailored Versions

Keeping your core experiences, skills, and education organized in one structured workspace makes it effortless to produce focused PDFs for each path without inventing details or losing track of dates.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    slug: "structuring-a-memorable-motivation-letter",
    title: "Structuring a Memorable Motivation Letter",
    cover_image: makeCoverSvg("Motivation Letter Structure", "Motivation Letters", "#6d28d9", "#9333ea"),
    category: "Motivation Letters",
    author: "Sara Benali",
    published_at: "2026-11-24",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "Purdue OWL — Writing Personal Statements", url: "https://owl.purdue.edu/" },
    ],
    content: `## Moving Beyond Generic Openers

Statements that begin with "Since childhood, I have always been passionate about..." blend into hundreds of nearly identical applications. Strong motivation letters open with a specific intellectual question, turning point, or problem you encountered in your studies or community.

## A Proven Four-Part Arc

You do not need poetic prose to write an unforgettable letter. Use a clear, logical progression:

1. **The Spark & Focus**: State the specific area you want to pursue and the real-world or research problem that drew you to it.
2. **Evidence of Readiness**: Connect two or three concrete experiences—a research assistantship, internship, or capstone project—showing you have already tested your interest through action.
3. **Why This Program or Organization**: Explain how the curriculum, lab groups, or team mission aligns with your goals. Mention specific tracks or competencies rather than generic praise.
4. **Future Contribution**: Describe what you plan to build or investigate after completing the opportunity and how it connects to your long-term career objective.

## Show, Don't Just Claim

Instead of writing "I am a dedicated leader and fast learner," describe a moment you coordinated a student team under a tight deadline or taught yourself a new tool to unblock a project. Concrete evidence makes your motivation letter persuasive, grounded, and uniquely yours.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000006",
    slug: "tailoring-motivation-letters-for-data-science-roles",
    title: "Tailoring Motivation Letters for Data Science Roles",
    cover_image: makeCoverSvg("Data Science Letters", "Motivation Letters", "#5b21b6", "#7c3aed"),
    category: "Motivation Letters",
    author: "Tariq Mansour",
    published_at: "2026-12-03",
    opportunity_id: "00000000-0000-4000-8000-000000000009",
    created_at: CREATED,
    sources: [
      { label: "Northwind Analytics — Data Science Internship", url: "https://example.org/northwind-ds" },
      { label: "CRISP-DM Data Science Project Lifecycle", url: "https://www.datascience-pm.com/" },
    ],
    content: `## What Data Teams Look For Beyond Buzzwords

Listing "Machine Learning" and "Python" at the top of a motivation letter does not differentiate you from other applicants. Analytics and data science teams want interns who understand messy data, ask sharp questions, and communicate findings to non-technical stakeholders.

## Highlight End-to-End Thinking

When describing an academic or internship project in your letter, walk briefly through the decisions you made rather than only naming the final algorithm:

- How did you clean missing or noisy records?
- Why did you choose a particular evaluation metric (for example, F1 score over raw accuracy on imbalanced classes)?
- How did your analysis influence a real product or research decision?

## Connect Domain Curiosity With Technical Craft

Organizations like Northwind Analytics value interns who pair SQL and Python fluency with genuine curiosity about the problem domain—whether healthcare, education, climate, or finance. Close your letter by naming the skills you hope to sharpen during the internship and the energy you will bring to collaborative code and model reviews.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000007",
    slug: "preparing-for-scholarship-committee-interviews",
    title: "Preparing for Scholarship Committee Interviews",
    cover_image: makeCoverSvg("Scholarship Interviews", "Interview Prep", "#b45309", "#d97706"),
    category: "Interview Prep",
    author: "Sara Benali",
    published_at: "2026-11-15",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "Chevening Interview Preparation Advice", url: "https://www.chevening.org/" },
    ],
    content: `## Expect Conversations About Purpose, Not Trivia

Scholarship panels rarely try to trick candidates with obscure facts. They already know your grades from your transcript; the interview tests clarity of purpose, resilience, communication under pressure, and alignment with the award's mission.

## Five Questions Almost Every Panel Asks

Prepare concise 60-to-90-second stories for these recurring themes without memorizing scripts word for word:

1. Why did you choose this specific degree and host country?
2. Walk us through a challenge or setback in a team or research project.
3. How will this scholarship help you create impact in your field over the next five years?
4. What perspective or contribution do you bring to an international cohort?
5. Do you have any questions for the committee?

## Use the STAR Method Naturally

Anchor behavioral answers in **Situation, Task, Action, and Result**. Spend only a sentence or two on background so most of your answer highlights the actions you personally took and what you learned.

## Practical Logistics for Online Interviews

Test your microphone, lighting, and internet connection 24 hours ahead, keep a copy of your submitted motivation letter nearby for reference, and log your interview date in your application tracker with a follow-up reminder afterward.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000008",
    slug: "following-up-professionally-after-applications-and-interviews",
    title: "Following Up Professionally After Applications and Interviews",
    cover_image: makeCoverSvg("Professional Follow-Ups", "Interview Prep", "#9a3412", "#ea580c"),
    category: "Interview Prep",
    author: "Lina Haddad",
    published_at: "2026-11-11",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "MIT Career Advising — Post-Interview Etiquette", url: "https://capd.mit.edu/" },
    ],
    content: `## When Silence Does Not Mean Rejection

Waiting weeks after submitting a scholarship package or completing an interview can feel stressful, yet admissions offices and hiring teams regularly batch decisions across dozens of candidates. Sending polite, well-timed follow-ups shows professionalism—provided you respect stated timelines.

## Post-Interview Thank-You Notes

Within 24 to 48 hours of an interview, send a brief, four-sentence email thanking the interviewers for their time. Mention one specific topic you enjoyed discussing so the note feels genuine rather than automated, and reaffirm your enthusiasm for the opportunity.

## Checking In on Application Status

Only send a status inquiry if the organization's published decision date has passed or at least two to three weeks have elapsed since a promised update window. Keep your message courteous, include your full name and application reference ID, and ask whether any additional documentation is needed.

## Keep Your Pipeline Organized

Record every submission confirmation, interview date, and planned follow-up in one tracker. Seeing your statuses clearly—from *Preparing* to *Submitted*, *Under review*, and *Interview*—prevents duplicate emails and ensures no opportunity slips through the cracks.`,
  },
];
