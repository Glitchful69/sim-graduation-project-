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
    opportunity_id: "00000000-0000-4000-8000-000000000003",
    created_at: CREATED,
    sources: [
      { label: "Swedish Institute — SI Scholarship for Global Professionals", url: "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/" },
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
    opportunity_id: "00000000-0000-4000-8000-000000000020",
    created_at: CREATED,
    sources: [
      { label: "Google — Google Student Internships", url: "https://www.google.com/about/careers/applications/jobs/results/95046224276529862-software-engineering-intern-summer-2027" },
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
    opportunity_id: null,
    created_at: CREATED,
    sources: [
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

Analytics and data science teams value interns who pair SQL and Python fluency with genuine curiosity about the problem domain—whether healthcare, education, climate, or finance. Close your letter by naming the skills you hope to sharpen during the internship and the energy you will bring to collaborative code and model reviews.`,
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
  {
    id: "10000000-0000-4000-8000-000000000009",
    slug: "erasmus-mundus-joint-masters-complete-guide",
    title: "Erasmus Mundus Joint Masters (EMJM): Complete Guide for Applicants",
    cover_image: makeCoverSvg("Erasmus Mundus Guide", "Program Spotlight", "#1d4ed8", "#2563eb"),
    category: "Program Spotlight",
    author: "Dr. Amira El-Sayed",
    published_at: "2026-12-29",
    opportunity_id: "00000000-0000-4000-8000-000000000023",
    created_at: CREATED,
    sources: [
      { label: "European Commission — Erasmus Mundus Joint Masters", url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/erasmus-mundus-joint-masters" },
      { label: "EACEA — Erasmus Mundus Catalogue", url: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en" },
    ],
    content: `## What Makes Erasmus Mundus Unique

Erasmus Mundus Joint Masters (EMJM) are prestigious, integrated international Master's programmes delivered jointly by a consortium of universities across at least two—and often three or four—European countries. Instead of spending two years at a single campus, students rotate across partner institutions and graduate with a joint or multiple degree.

## Who It Is For

EMJM scholarships are open to **students of all nationalities worldwide** (both EU and non-EU citizens, including applicants from Türkiye) who hold—or are about to complete—a Bachelor's degree in a relevant discipline. Programmes span computer science, renewable energy, public policy, biotechnology, linguistics, urban studies, and dozens of interdisciplinary niches.

## Funding & Coverage

Selected scholarship holders receive a comprehensive package funded by the European Union:

- **Full tuition fee waiver** across all consortium universities.
- **Monthly living stipend up to €1,400** for the duration of the programme (typically 12 to 24 months) to cover housing, food, and daily costs.
- **Travel and installation contribution** plus comprehensive health insurance coverage across mobility countries.

## Key Requirements & Documents

Because each consortium manages its own admissions portal, exact prerequisites vary by track, but almost every programme requests:

1. **Academic CV** (frequently in Europass or clean reverse-chronological format).
2. **Motivation letter** tailored specifically to the consortium's mobility tracks and thesis options.
3. **Official transcripts and Bachelor's diploma** (or expected graduation certificate if in your final year).
4. **Two academic or professional recommendation letters**.
5. **Proof of English proficiency** (typically IELTS Academic 6.5 or TOEFL iBT 90+, though exact thresholds vary by consortium) and **passport copy**.

## Official Timeline Notes

There is **no single central deadline** for Erasmus Mundus. Most consortia open applications between **October and November** and close between **December and February** for autumn entry the following academic year. You may apply to **up to three EMJM programmes** in a single cycle—choose them strategically rather than scattering identical applications.

## Practical Application Tips

- **Map the mobility track in your letter**: Explain why studying Semester 1 in Country A and Semester 2 in Country B uniquely serves your thesis or career goal, rather than describing only one host university.
- **Check consortium-specific credit prerequisites**: Some technical programmes require a specific number of ECTS credits in mathematics, programming, or lab work; highlight matching courses clearly.
- **Apply early for reference uploads**: Many EMJM portals only send the referee link after you enter referee details, and a missing reference can automatically disqualify an otherwise complete file.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000010",
    slug: "daad-study-scholarships-masters-germany-guide",
    title: "DAAD Study Scholarships for Master's in Germany: Eligibility & Tips",
    cover_image: makeCoverSvg("DAAD Master's Guide", "Program Spotlight", "#1e3a8a", "#3b82f6"),
    category: "Program Spotlight",
    author: "Tariq Mansour",
    published_at: "2026-12-27",
    opportunity_id: "00000000-0000-4000-8000-000000000024",
    created_at: CREATED,
    sources: [
      { label: "DAAD Scholarship Database — Study Scholarships (All Disciplines)", url: "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?status=&origin=&subjectGrps=&daad=&intention=&q=&page=1&detail=50026200" },
      { label: "Study in Germany — Official Information Portal", url: "https://www.study-in-germany.de/en/" },
    ],
    content: `## Why the DAAD All-Disciplines Master's Scholarship Stands Out

Public universities in Germany already charge little to no tuition for most consecutive Master's programmes, which makes living costs the main barrier for international students. The **DAAD Study Scholarships – Master Studies for All Academic Disciplines** removes that barrier with a structured monthly stipend, travel support, and optional German language training before classes begin.

## Who It Is For

This call targets graduates across almost every academic discipline (separate DAAD tracks exist for fine arts, music, architecture, and performing arts) who plan to pursue a full-time postgraduate Master's degree at a state or state-recognised German university.

Before applying, confirm two strict DAAD eligibility rules:

- **Degree recency**: Your first university degree should generally not date back more than **6 years** at the application deadline.
- **Residency limit**: Applicants who have already resided in Germany for **longer than 15 months** at the time of application are generally ineligible.

## Funding Benefits

Awardees typically receive:

- **€992 per month** living stipend.
- **Health, accident, and personal liability insurance** contributions.
- **Travel allowance** and an annual **study allowance**.
- Optional **pre-study German language course** (2 to 6 months in Germany) and exam fee reimbursement, even if your Master's programme is taught in English.

## Key Requirements & Timeline Notes

Standard documents include a tabular **CV**, a **Letter of Motivation** (1–3 pages detailing academic and personal reasons for studying in Germany), **university transcripts and degree certificates**, an **academic recommendation letter** (on the DAAD template), **language certificates** matching your target programmes, and a **list of up to three preferred German Master's programmes**.

**Important timeline note:** DAAD deadlines vary by **country of origin**, usually falling between **September and November** for studies starting the following autumn. Always verify your exact country call inside the official DAAD Scholarship Database—and remember that you apply to the German universities separately on their own admissions timelines.

## Practical Application Tips

- **Research three realistic degree programmes first**: Selection panels check whether you actually meet the ECTS and language prerequisites of the German programmes listed in your DAAD form.
- **Explain "Why Germany?" with precision**: Connect your field to specific German university chairs, research institutes, or curriculum modules rather than generic praise for German engineering or culture.
- **Use the official DAAD reference form**: Ask your professor to follow DAAD's current portal instructions early so the sealed or digitally uploaded reference matches the exact call format.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000011",
    slug: "fulbright-masters-grant-turkiye-application-guide",
    title: "Fulbright Master's Grant (Türkiye): Requirements, Timeline & Strategy",
    cover_image: makeCoverSvg("Fulbright Türkiye Guide", "Program Spotlight", "#0f4c81", "#0284c7"),
    category: "Program Spotlight",
    author: "Sara Benali",
    published_at: "2026-12-25",
    opportunity_id: "00000000-0000-4000-8000-000000000022",
    created_at: CREATED,
    sources: [
      { label: "Turkish Fulbright Commission — Master's Grant (Yüksek Lisans Bursu)", url: "https://fulbright.org.tr/burslar/t-c-vatandaslarina-verilen-burslar/yuksek-lisans-bursu" },
      { label: "Fulbright Foreign Student Program Overview", url: "https://foreign.fulbrightonline.org/" },
    ],
    content: `## Inside the Fulbright Master's Grant for Applicants from Türkiye

Administered by the Turkish Fulbright Commission (*Türkiye Fulbright Eğitim Komisyonu*), the Fulbright Master's Grant supports high-achieving citizens of the Republic of Türkiye pursuing a Master's degree in the United States. Beyond financial support covering tuition, living stipend, airfare, and health insurance (up to the programme's annual cap), Fulbright provides university placement advising and a global alumni network.

## Who It Is For—and Key Exclusions

Applicants must be citizens of Türkiye who hold a Bachelor's degree or are in their final year of undergraduate study. Check these critical eligibility rules early:

- **Minimum GPA**: At least **3.00 / 4.00** or **76.66 / 100** (note that if both scales appear on your transcript, the **4.00 scale takes precedence**).
- **English proficiency**: Minimum **TOEFL iBT 75**, **IELTS Academic 6.0**, **PTE Academic 60**, or an approved Turkish university English exam equivalent specified in the annual call.
- **Ineligible profiles**: U.S. dual citizens, U.S. permanent residents (green card holders), and applicants currently studying or working in the United States are not eligible.
- **Field caveats**: Clinical patient-contact programmes (such as Medicine, Dentistry, Veterinary Medicine, and Clinical Psychology) are excluded, and **MBA tracks require at least 1 year of full-time work experience**.

## Official Timeline Notes

The Turkish Fulbright Master's application runs roughly **16 months ahead of U.S. enrollment**. Calls typically close in **spring (around April)** for U.S. Master's study beginning in the autumn of the *following* year. Shortlisted candidates are invited to interviews in Ankara or online, after which nominees take standardized tests (such as GRE/GMAT and official TOEFL if needed) and apply to U.S. universities with Fulbright placement guidance.

## Practical Application Tips

1. **Separate your two essays cleanly**: Fulbright asks for both a **Study/Research Objective** (academic focus, specialization, why U.S. training is needed) and a **Personal Statement** (narrative arc, formative experiences, cultural ambassador mindset). Avoid repeating the same paragraphs in both.
2. **Demonstrate home-country impact**: Fulbright is a mutual-understanding exchange programme. Articulate clearly how you will apply your U.S. training in Türkiye after graduation (remembering the J-1 two-year home-country physical presence requirement).
3. **Choose three thoughtful recommenders**: Pair professors who supervised your capstone or research with a supervisor who can vouch for your maturity and independence.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000012",
    slug: "summer-at-epfl-research-internship-guide",
    title: "Summer@EPFL Research Internship: How to Land a Paid CS Summer in Switzerland",
    cover_image: makeCoverSvg("Summer@EPFL Guide", "Program Spotlight", "#991b1b", "#dc2626"),
    category: "Program Spotlight",
    author: "Lina Haddad",
    published_at: "2026-12-23",
    opportunity_id: "00000000-0000-4000-8000-000000000039",
    created_at: CREATED,
    sources: [
      { label: "Summer@EPFL — Official Programme Portal", url: "https://summer.epfl.ch/" },
      { label: "EPFL School of Computer and Communication Sciences (IC) Labs", url: "https://www.epfl.ch/schools/ic/research/" },
    ],
    content: `## Why Summer@EPFL Is a Top Research Launchpad

Hosted by the School of Computer and Communication Sciences (IC) at École Polytechnique Fédérale de Lausanne in Switzerland, **Summer@EPFL** gives undergraduate and Master's students a 2- to 3-month immersion inside world-class research labs working on systems, machine learning, security, graphics, algorithms, and communications.

## Who It Is For

- Students enrolled in a **Bachelor's (at least 2nd year)** or **Master's** programme in Computer Science, Computer Engineering, Electrical Engineering, Telecommunications, or closely related fields.
- You **must remain an enrolled student** during the summer stay (graduating before the internship starts without continuing to a Master's typically breaks eligibility).
- PhD students and current EPFL students are not eligible for this track.

## Funding & Logistics

Selected interns receive a **CHF 1,800/month living allowance** plus **reimbursement of economy travel costs** to and from Lausanne. Most internships run between late May/June and August/September, aligned directly with your host lab's schedule.

## Required Documents & Official Timeline

The Summer@EPFL application is refreshingly streamlined: you submit your **CV**, **academic transcript(s)**, and a **motivation letter**, and select your top preferred research labs inside the portal.

The annual deadline consistently falls on the **Sunday closest to December 1** for the following summer—much earlier than many corporate internships. Candidates who wait until spring have already missed the window by months.

## Practical Tips to Stand Out

1. **Read recent papers from your target labs**: Because Summer@EPFL matches candidates directly with lab professors and PhD mentors, naming 2–3 specific labs and referencing a recent project or codebase immediately proves genuine research fit.
2. **Make your CV project-heavy and verifiable**: Include links to GitHub repositories, technical reports, course projects, or open-source contributions that show you can write clean research code independently.
3. **Explain your technical readiness concisely**: In your motivation letter, connect specific coursework (distributed systems, compilers, optimization, deep learning) to the exact problems your preferred EPFL lab investigates.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000013",
    slug: "tubitak-2247-c-star-undergraduate-research-guide",
    title: "TÜBİTAK 2247-C STAR Program: Paid Undergraduate Research in Türkiye",
    cover_image: makeCoverSvg("TÜBİTAK 2247-C STAR", "Program Spotlight", "#065f46", "#10b981"),
    category: "Program Spotlight",
    author: "Dr. Amira El-Sayed",
    published_at: "2026-12-21",
    opportunity_id: "00000000-0000-4000-8000-000000000045",
    created_at: CREATED,
    sources: [
      { label: "TÜBİTAK BİDEB — 2247-C STAR Program Information", url: "https://tubitak.gov.tr/tr/burslar/lisans/burs-programlari/icerik/2247-c-stajyer-arastirmaci-burs-programi-star" },
      { label: "TÜBİTAK e-BİDEB Application Portal", url: "https://e-bideb.tubitak.gov.tr/" },
    ],
    content: `## Why Undergraduates Should Target TÜBİTAK 2247-C STAR

Many students applying to international Master's programmes or European summer labs realize too late that research experience is the single strongest differentiator on an academic CV. **TÜBİTAK 2247-C STAR (Stajyer Araştırmacı Burs Programı)** lets undergraduates in Türkiye join active, TÜBİTAK-funded research projects—while receiving a monthly research scholarship.

## Who It Is For

Check the core eligibility conditions published by TÜBİTAK BİDEB:

- **Citizenship**: Turkish citizens or **Blue Card (Mavi Kart)** holders enrolled in an undergraduate degree programme in Türkiye.
- **Academic standing**: Completed at least the **1st year** of study, with at least **6 months remaining** in the normal duration of your degree, and a minimum **GPA of 2.00 / 4.00**.
- **Entrance ranking**: Ranked within the **top 300,000 in YKS TYT**.
- **Employment & registration**: Must **not be employed** full-time or part-time during the scholarship period, and must maintain an up-to-date **ARBİS** researcher profile.

## Official Timeline Notes

Unlike fixed-date international calls, 2247-C STAR opens in **periodic calls** announced on **e-bideb.tubitak.gov.tr** (often once or twice per year, with project listings published alongside the call). Monitor the BİDEB announcements page regularly and set up your ARBİS account *before* a call opens so you are not scrambling during a short submission window.

## Practical Application Tips

1. **Contact a Principal Investigator (PI) early**: STAR pairs you with an eligible ongoing TÜBİTAK research project. Look up faculty members in your department (or partner universities) running TÜBİTAK 1001, 1002, 1003, or 3501 projects and send a concise email with your transcript and technical skills.
2. **Prepare a crisp motivation statement**: Explain which tasks in the host project—data collection, lab experiments, simulation, literature synthesis, or software tooling—you can contribute to from week one.
3. **Leverage STAR as a stepping stone**: Document your deliverables carefully (posters, code, co-authored workshop papers) and nurture a relationship with your project PI; a strong reference from a TÜBİTAK project advisor carries tremendous weight for future Erasmus Mundus, DAAD, Fulbright, or EPFL applications.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000014",
    slug: "jean-monnet-scholarship-programme-guide",
    title: "Jean Monnet Scholarship Programme: Funding Your EU Studies from Türkiye",
    cover_image: makeCoverSvg("Jean Monnet Guide", "Program Spotlight", "#1e40af", "#4f46e5"),
    category: "Program Spotlight",
    author: "Tariq Mansour",
    published_at: "2026-12-19",
    opportunity_id: "00000000-0000-4000-8000-000000000021",
    created_at: CREATED,
    sources: [
      { label: "Jean Monnet Scholarship Programme — Official Portal", url: "https://jeanmonnet.org.tr/" },
      { label: "Directorate for EU Affairs — Ministry of Foreign Affairs of Türkiye", url: "https://www.ab.gov.tr/" },
    ],
    content: `## One of the Most Generous EU Scholarships Available in Türkiye

Funded by the European Union and managed by the **Directorate for EU Affairs (Ministry of Foreign Affairs of the Republic of Türkiye)** together with the EU Delegation to Türkiye, the **Jean Monnet Scholarship Programme** supports 3 to 12 months of postgraduate study or research at universities in EU member states across topics aligned with the **EU acquis chapters**.

## Who It Is For

Jean Monnet is uniquely accessible across three sectors in Türkiye:

- **University sector**: Senior-year undergraduate students, Master's/PhD students, and academic or administrative staff at universities in Türkiye.
- **Public sector**: Civil servants and staff employed in public institutions in Türkiye.
- **Private sector**: Employees at private companies, NGOs, chambers, and associations in Türkiye (subject to the specific work-experience rules in the annual call).

## Key Requirements & EU Acquis Alignment

Every applicant selects a specific **EU acquis chapter** (such as Digital Transformation & Media, Environment & Climate Change, Energy, Judiciary & Fundamental Rights, Competition Policy, or Education & Culture) and proposes a postgraduate programme in an EU member state directly linked to that chapter.

Typical application documents include a **CV**, **official transcripts**, a **valid foreign language proficiency certificate** (in the official EU language of your intended study, meeting the score threshold listed in that year's call), **passport/ID documentation**, and sector-specific enrollment or employment verification forms.

## Official Timeline Notes

The annual announcement usually launches in **late summer or early autumn**, with application deadlines typically falling in **late October** (for example, late October for the following academic year's cohort). Candidates who pass administrative and eligibility checks sit a **written exam** testing analytical writing on EU acquis topics in their target language.

## Practical Application Tips

1. **Pick your acquis chapter before picking universities**: Don't force an unrelated degree into an EU chapter. Read the Directorate for EU Affairs chapter briefs to make sure your intended curriculum matches the chapter's policy scope.
2. **Prepare for the written exam early**: Practice writing structured, policy-grounded essays in your study language analyzing how Türkiye's alignment with your chosen chapter impacts institutions, citizens, or industry.
3. **Double-check language certificate validity**: Jean Monnet enforces strict rules on which exams (YDS, e-YDS, TOEFL, IELTS, DELF, TestDaF, etc.) and issue dates are accepted—verify the official annual call PDF line by line.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000015",
    slug: "how-to-write-a-strong-statement-of-purpose",
    title: "How to Write a Strong Statement of Purpose & Motivation Letter",
    cover_image: makeCoverSvg("Statement of Purpose", "Motivation Letters", "#7c3aed", "#a855f7"),
    category: "Motivation Letters",
    author: "Sara Benali",
    published_at: "2026-12-17",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "MIT Communication Lab — Graduate School Personal Statement", url: "https://mitcommlab.mit.edu/" },
      { label: "Purdue OWL — Writing the Personal Statement", url: "https://owl.purdue.edu/" },
    ],
    content: `## Statement of Purpose vs. Motivation Letter: Know the Difference

Although many European portals use *Motivation Letter* and North American universities ask for a *Statement of Purpose (SOP)*, both answer the same fundamental question: **Why you, why this programme, and why now?** The main nuance is emphasis—an SOP leans heavily into your intellectual trajectory, research questions, and academic preparation, whereas a scholarship motivation letter often blends academic goals with leadership and societal impact.

## A High-Impact Five-Paragraph Blueprint

Whether your limit is 500 words or two pages, this structure keeps committees engaged from start to finish:

1. **Focused Opening (10–15%)**: Skip clichés ("I have always been fascinated by science"). Start with the exact problem, question, or project that crystallized your direction.
2. **Academic & Technical Foundation (25%)**: Highlight the advanced courses, thesis, or lab methods that prepared you to handle graduate-level work or a demanding internship.
3. **Evidence Through Action (25%)**: Dive deeply into one or two flagship projects. State the challenge, your exact contribution, the obstacle you overcame, and what you learned—not just a list of titles already on your CV.
4. **Tailored Programme Fit (20%)**: Name two or three specific courses, labs, faculty members, or mobility tracks in the target programme and explain how they fill the exact gap between where you are and where you are going.
5. **Post-Programme Impact (15%)**: Sketch a realistic 3-to-5-year path showing how you will put the degree or fellowship to work.

## Addressing Weak Spots Without Sounding Defensive

Have a lower GPA in your sophomore year, a switch in majors, or a gap semester? Address it briefly and matter-of-factly in two or three sentences: note the context, point to upward grade trends or later high-level coursework, and move immediately back to your strengths. Never apologize excessively or blame instructors.

## Final Revision Checklist

- **The "swap test"**: If you could replace the university or scholarship name with another one without rewriting a full paragraph, your "Why this programme" section is too generic.
- **Cut filler adjectives**: Replace words like *passionate*, *hardworking*, and *prestigious* with verifiable facts and outcomes.
- **Read it aloud**: Awkward transitions and overly long sentences stand out immediately when spoken.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000016",
    slug: "building-a-competitive-academic-cv-as-an-undergraduate",
    title: "Building a Competitive Academic CV as an Undergraduate",
    cover_image: makeCoverSvg("Undergraduate Academic CV", "CV Writing", "#0f766e", "#14b8a6"),
    category: "CV Writing",
    author: "Dr. Amira El-Sayed",
    published_at: "2026-12-15",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "Stanford Career Education — CVs & Resumes", url: "https://careered.stanford.edu/" },
      { label: "Europass — Create Your European CV", url: "https://europa.eu/europass/en" },
    ],
    content: `## You Don't Need Published Papers to Have a Strong Academic CV

Many undergraduates hesitate to apply for top Master's scholarships or summer research internships because they assume an academic CV requires journal publications. Admissions committees do not expect a sophomore or junior to have a PhD-level publication list—they look for **academic rigor, independent initiative, and clear potential for research or graduate study**.

## Recommended Section Order for Undergraduates

Keep formatting clean, single-column, and easy to scan (1 to 2 pages maximum):

1. **Header**: Full name, email, phone, city/country, and clickable links (GitHub, Google Scholar, LinkedIn, or academic portfolio). Omit unnecessary personal details like marital status or full street address unless requested.
2. **Education**: Degree, university, expected graduation month/year, official GPA with scale (e.g., 3.74 / 4.00), honors/class rank if strong, thesis or capstone title, and 4–6 relevant upper-division courses.
3. **Research & Academic Projects**: Treat substantial capstone projects, independent studies, or lab volunteering as first-class entries. State the research question, methodology/tools, and tangible outcome (poster, report, benchmark improvement, open-source artifact).
4. **Experience & Teaching**: Include summer internships, undergraduate teaching assistantships (UTA), lab assistant roles, or tutoring.
5. **Honors, Awards & Grants**: Dean's list, merit tuition waivers, TÜBİTAK or university undergraduate grants, hackathon placements, or Olympiad medals.
6. **Skills & Languages**: Group technical tools logically and list spoken languages with standard **CEFR levels** (e.g., English C1 — IELTS 7.5; German B1).
7. **Extracurricular Leadership & Volunteering**: Keep it selective—highlight roles where you organized events, mentored peers, or led a technical student team.

## Turning Coursework Into Compelling Bullet Points

Compare these two versions of the same undergraduate project:

- *Weak*: "Did a machine learning course project on medical images using Python."
- *Strong*: "Trained a PyTorch ResNet-50 classifier on 12,000 chest X-ray scans with class-balanced augmentation, improving macro-F1 from 0.71 to 0.84; authored a 10-page IEEE-format technical report."

## Formatting Standards That Always Pass Review

Use a crisp readable font (10–11 pt), consistent date alignment, reverse-chronological ordering within each section, and export as a text-selectable PDF named clearly (for example, *Firstname_Lastname_CV.pdf*).`,
  },
  {
    id: "10000000-0000-4000-8000-000000000017",
    slug: "how-to-ask-professors-for-letters-of-recommendation",
    title: "How to Ask Professors for Strong Letters of Recommendation",
    cover_image: makeCoverSvg("Recommendation Letters", "Application Guide", "#0369a1", "#0ea5e9"),
    category: "Application Guide",
    author: "Lina Haddad",
    published_at: "2026-12-13",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "UC Berkeley Career Engagement — Letters of Recommendation", url: "https://career.berkeley.edu/" },
      { label: "Cornell Graduate School — Requesting Recommendations", url: "https://gradschool.cornell.edu/" },
    ],
    content: `## Depth of Knowledge Beats Prestigious Titles

One of the biggest misconceptions among students is that a brief letter from a department chair or dean who barely knows them carries more weight than a detailed letter from an assistant professor who supervised their lab project. Selection committees can spot generic "Student X earned an A in my class" letters instantly. Always prioritize referees who have seen you **think critically, solve messy problems, and respond to feedback**.

## When to Ask

Reach out **4 to 6 weeks before your earliest deadline**. Professors juggle teaching, grant writing, and advising; giving them comfortable lead time turns a rushed half-page note into a thoughtful, detailed endorsement.

## Make It Easy to Say Yes: The "Referee Packet"

Once a professor agrees to support your application, send a single well-organized email containing everything they need:

- Your updated **CV** and **unofficial transcript**.
- A **draft of your Statement of Purpose or motivation letter** so their letter reinforces your narrative.
- A **3-to-5 bullet reminder** of the exact courses, project title, thesis topic, or class presentation you completed with them (especially helpful if the class was a year ago).
- A clean **table of programmes**, listing each programme name, submission method (automated portal link vs. PDF upload), and exact deadline.

## A Simple, Respectful Request Template

> Dear Prof. [Last Name],
>
> I hope you are having a great semester. I really enjoyed your [Course Name] class last spring—especially our project on [Topic]—and I am now applying to Master's scholarships in [Field] for Fall 2027, including [Programme 1] and [Programme 2].
>
> Would you feel comfortable writing a strong letter of recommendation on my behalf? My earliest deadline is [Date]. If you are able to support my applications, I would be happy to share my CV, transcript, draft motivation letter, and a brief summary of my work in your course.
>
> Thank you very much for considering this,
> [Your Name]

Notice the phrase *"comfortable writing a strong letter"*—it gracefully gives the professor an easy way to decline if they cannot write enthusiastically.

## Follow-Up Etiquette & Gratitude

Send a polite reminder **10 days** and **3 days** before the deadline if a portal still shows "Pending." Where portals offer a confidentiality waiver (such as FERPA in U.S. applications), waiving your right to view the letter signals credibility to admissions committees. Finally, always email your referees afterward to thank them—and let them know where you get accepted!`,
  },
  {
    id: "10000000-0000-4000-8000-000000000018",
    slug: "preparing-for-ielts-and-toefl-language-requirements",
    title: "Preparing for IELTS & TOEFL: Meeting International Language Requirements",
    cover_image: makeCoverSvg("IELTS & TOEFL Guide", "Application Guide", "#4338ca", "#6366f1"),
    category: "Application Guide",
    author: "Tariq Mansour",
    published_at: "2026-12-11",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "IELTS Official — Test Format & Preparation", url: "https://www.ielts.org/" },
      { label: "ETS — Official TOEFL iBT Information", url: "https://www.ets.org/toefl.html" },
      { label: "Council of Europe — CEFR Language Levels", url: "https://www.coe.int/en/web/common-european-framework-reference-languages" },
    ],
    content: `## Decode CEFR Levels and Sub-Score Rules First

International scholarships frequently express English proficiency using the **Common European Framework of Reference (CEFR)** or test-specific cutoffs. As a practical benchmark:

- **CEFR B2**: Typically corresponds to **IELTS Academic 5.5–6.5** or **TOEFL iBT 72–94** (common baseline for many Master's scholarships and internships like Fulbright Türkiye or MBZUAI).
- **CEFR C1**: Typically corresponds to **IELTS Academic 7.0–8.0** or **TOEFL iBT 95–113** (often required by selective global fellowships such as Schwarzman Scholars or top UK/European tracks).

**Watch the hidden trap: section minimums.** A programme may require IELTS 6.5 overall *with no band below 6.0*, or TOEFL 90 *with at least 22 in Writing*. Check sub-score thresholds for every programme on your shortlist before booking your exam.

## IELTS Academic vs. TOEFL iBT: Which Should You Pick?

Both are widely accepted worldwide, so choose the format where you perform more naturally:

- **IELTS Academic**: Features a **face-to-face (or live video) Speaking interview** with a human examiner, varied accents in Listening (UK, Australian, North American), and shorter varied question types in Reading.
- **TOEFL iBT**: Delivered fully on computer, including **microphone-recorded Speaking tasks**, integrated Listening + Reading + Writing synthesis tasks, and heavily academic North American lecture passages.

Check one detail before registering: **both IELTS and TOEFL scores expire 2 years from the test date**, and some programmes require your score to remain valid through the *enrollment* date—not only the application deadline.

## A Realistic 8-Week Study Plan

1. **Weeks 1–2 (Baseline & Mechanics)**: Take one full timed official diagnostic test to identify your weakest section. Learn the exact grading rubrics for Writing and Speaking.
2. **Weeks 3–5 (Targeted Skill Drills)**: Practice timed Reading and Listening daily, and write two full essays per week reviewing coherence, paragraph structure, and lexical precision.
3. **Weeks 6–7 (Full Timed Simulations)**: Complete at least three full-length mock tests under real exam timing (including speaking out loud with a timer).
4. **Week 8 (Polish & Logistics)**: Review recurring grammar/timing slips, confirm your passport ID requirements for test day, and rest the night before.

## What About Medium of Instruction (MOI) Waivers?

Some universities waive IELTS/TOEFL if your Bachelor's degree was taught 100% in English—**but many major scholarship bodies still require an official standardized test**. Never assume an MOI letter will be accepted until you confirm it directly in the official call.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000019",
    slug: "navigating-international-scholarships-from-turkiye",
    title: "Navigating International Scholarships from Türkiye: Documents, Apostille & Timelines",
    cover_image: makeCoverSvg("Türkiye Applicant Guide", "Scholarship Tips", "#b45309", "#f59e0b"),
    category: "Scholarship Tips",
    author: "Sara Benali",
    published_at: "2026-12-09",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "e-Devlet Kapısı — Official Public Services Portal", url: "https://www.turkiye.gov.tr/" },
      { label: "Republic of Türkiye Ministry of Foreign Affairs", url: "https://www.mfa.gov.tr/" },
      { label: "Study in Europe — Official EU Higher Education Portal", url: "https://education.ec.europa.eu/study-in-europe" },
    ],
    content: `## Practical Realities for Applicants Applying from Türkiye

Students applying abroad from Türkiye have access to an impressive mix of global and bilateral programmes—including Erasmus Mundus, DAAD, Fulbright Türkiye, Jean Monnet, Italian MAECI, KAIST, and European summer research internships. Yet many strong applicants lose precious weeks to paperwork friction that is completely avoidable once you know the workflow.

## Transcripts, Diplomas, and e-Devlet Verification

Start by checking what each portal accepts at the **application stage** versus the **enrollment/visa stage**:

- **English documents directly from your Student Affairs (*Öğrenci İşleri*)**: Most Turkish universities issue official English transcripts and graduation/student certificates. Request these early—they save you translation costs and match international formats cleanly.
- **e-Devlet barcoded PDFs**: Widely accepted for initial online applications (and easy to verify via QR code), though some foreign universities or consulates still request **wet-stamped (*ıslak imzalı*)** copies once you are admitted.
- **GPA scale note**: If your transcript displays both a 4.00 GPA and a 100-point YÖK conversion, always report your official primary scale honestly—never inflate it with unofficial converters.

## Translations, Notary & Apostille Workflow

If a host university or embassy requires legalized documents (common for Italy, Germany, and national visa applications):

1. Obtain the original Turkish/English document with a wet signature and official stamp from your university.
2. Have Turkish-only documents translated by a **sworn translator (*yeminli tercüman*)** and notarized (*noter onaylı*) if required.
3. Request an **Apostille (*Apostil Şerhi*)**—free of charge in Türkiye—from your local **District Governorate (*Kaymakamlık*)** or **Governorate (*Valilik*)** for educational and administrative documents (or judicial offices for court/criminal record documents).

## Budgeting Hidden Upfront Costs

Even "fully funded" scholarships rarely reimburse upfront application expenses. Plan a dedicated application budget covering:

- Standardized test fees (IELTS/TOEFL, GRE/GMAT where needed) and extra score-reporting fees.
- University application fees (for example, uni-assist in Germany or U.S. graduate portals where fee waivers don't apply).
- Sworn translations, passport renewal (ensure at least 12–18 months of remaining validity), and visa/appointment service fees.
- **Partial-funding awareness**: If you win a tuition-only grant (such as NL Scholarship or Karolinska Institutet), factor in proof-of-funds requirements like Germany's *Sperrkonto* or national visa bank balances.

## A 12-Month Calendar from Türkiye

- **May–July**: Prepare IELTS/TOEFL, shortlist programmes, and gather English transcripts.
- **August–October**: Draft SOPs and request recommendation letters; submit **Jean Monnet**, **DAAD** (country-specific autumn calls), and early European fellowships.
- **November–December**: Submit **Summer@EPFL**, **ETH SSRF**, **MPI-SWS**, and early **Erasmus Mundus** consortia.
- **January–April**: Submit remaining **Erasmus Mundus**, **MAECI Italy**, **Fulbright Master's (Türkiye)**, and **TÜBİTAK 2247-C STAR** calls; prepare for spring interviews and visa appointments.`,
  },
  {
    id: "10000000-0000-4000-8000-000000000020",
    slug: "common-scholarship-and-internship-application-mistakes",
    title: "10 Common Scholarship & Internship Application Mistakes to Avoid",
    cover_image: makeCoverSvg("10 Mistakes to Avoid", "Scholarship Tips", "#9a3412", "#ef4444"),
    category: "Scholarship Tips",
    author: "Lina Haddad",
    published_at: "2026-12-08",
    opportunity_id: null,
    created_at: CREATED,
    sources: [
      { label: "DAAD — Tips for a Successful Application", url: "https://www.daad.de/en/" },
      { label: "European Commission — Erasmus+ Opportunities Guide", url: "https://erasmus-plus.ec.europa.eu/" },
    ],
    content: `## Why Qualified Candidates Still Get Rejected

Every application cycle, students with high GPAs and strong projects get screened out before a human committee even finishes reading their motivation letter. Almost all of those rejections stem from preventable process mistakes rather than a lack of talent. Audit your next application against these ten pitfalls.

## 1. Skipping Mandatory Eligibility Gates

Never skim the fine print. Programmes routinely enforce hard cutoffs on **current enrollment status** (e.g., summer research internships that disqualify students who graduate before the summer), **years since Bachelor's degree**, **host-country residency limits**, or **dual citizenship**. Verify every hard requirement before writing a single word.

## 2. Recycling a Generic Motivation Letter

Copying the same essay across five scholarships almost always shows—and accidentally leaving another university's name in paragraph four is an instant rejection. Keep your core personal story consistent, but rewrite the programme-fit section from scratch for every call.

## 3. Overlooking Language Sub-Score Minimums

Meeting an overall IELTS 6.5 or TOEFL 90 does not help if a programme demands a minimum 6.5 in Writing and you scored 6.0. Check both overall and component thresholds early enough to schedule a retake.

## 4. Asking Referees at the Last Minute

Emailing a professor five days before a portal closes creates stress and produces vague, generic endorsements. Request letters 4–6 weeks ahead and supply a concise summary of your achievements.

## 5. Misreading Timezones and Portal Deadlines

"January 15 at 23:59 CET" is earlier than midnight in several regions—and servers routinely slow down in the final hours. Treat **48 hours before the official cutoff** as your personal deadline.

## 6. Uploading Sloppy or Unreadable PDFs

Crooked smartphone photos of transcripts, upside-down scans, password-protected PDFs, or filenames like *final_final_v3.pdf* frustrate reviewers. Merge multi-page transcripts cleanly, verify text legibility, and use professional filenames.

## 7. Inconsistent Dates and Titles Across Documents

If your CV says you interned from June to August 2025, your application form says May to September, and your motivation letter mentions "last winter," reviewers question attention to detail. Cross-check dates across every field.

## 8. Focusing Only on Responsibilities Instead of Results

Listing job duties ("Responsible for testing APIs") blends into the crowd. Emphasize measurable results, technical decisions, and what changed because you were on the project.

## 9. Ignoring "Soft" Preferred Qualifications

Mandatory requirements get you past the first filter; preferred qualifications win the shortlist. If a call highlights leadership, home-country impact, or prior lab skills, make sure your essays and CV visibly address those themes.

## 10. Submitting Without a Fresh Pair of Eyes

After staring at your own motivation letter for ten hours, your brain automatically corrects typos and missing words. Ask a trusted mentor, classmate, or writing center advisor to read your complete PDF package before you press submit.`,
  },
];
