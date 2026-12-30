// OWNER: Person 1. 20 real scholarships and internships. official_url values are the programs' own pages.
// Same data is exported to scripts/seed-opportunities.sql (run `npm run seed:sql`).
//
// Source: the verified table in research.md (checked against official pages). Only stated requirements are
// encoded; anything the page does not state is omitted. Soft requirements go in preferred_qualifications.
// English tests converted with: IELTS 5.5-6.5 = B2, 7.0-8.0 = C1; TOEFL iBT 72-94 = B2, 95-113 = C1.
//
// ESTIMATED deadlines (next cycle not yet published; last cycle's date moved forward one year):
//   id 1 Chevening (2026-10-06), id 2 Fulbright Egypt (2026-05-31), id 5 Turkiye Burslari (2026-02-20),
//   id 11 ETH ESOP (2026-11-30), id 12 MEXT Egypt (2026-05-14), id 14 Australia Awards (2026-04-30),
//   id 15 Swiss Government Excellence (2026-11-10), id 19 DAAD RISE Germany (2026-11-30).
// TBC deadline: id 16 MSCA Doctoral Networks (2027-11-23 is the consortium call deadline, marked TBC by the EC).
// Other date caveats: id 13 uses the Chinese Embassy in the U.S. date; id 20 uses the window stated on the
// Google PhD listing (the BS listing states none).
// PAST deadlines kept on purpose (closed cycles, to demo expired opportunities being excluded):
//   id 7 Commonwealth Master's (2026-10-20), id 10 Knight-Hennessy (2026-10-06).
import type { DocType } from "@/lib/enums";
import type { Opportunity } from "@/types";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const CREATED = "2026-11-01T09:00:00.000Z";
const docs = (...d: DocType[]) => d;

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: id(1), type: "scholarship", title: "Chevening Scholarships",
    organization: "UK Foreign, Commonwealth and Development Office (FCDO) and partner organisations",
    academic_level: "master", field: "general", deadline: "2027-10-06",
    mandatory_requirements: [{ kind: "current_level", allowed: ["bachelor"] }],
    required_documents: docs("recommendation_letter", "passport", "other"),
    preferred_qualifications: [
      { label: "At least 2 years (2,800 hours) of work experience after your undergraduate degree" },
      { label: "Finished undergraduate studies at least 2 years before the deadline" },
      { label: "Commit to returning to your home country for at least 2 years after the award" },
      { label: "Apply to 3 eligible UK courses; unconditional UK university offer needed by 2027-07-08" },
      { label: "Not a British or dual British citizen and not UK-resident" },
    ],
    official_url: "https://www.chevening.org/scholarships/who-can-apply/eligibility/", created_at: CREATED,
  },
  {
    id: id(2), type: "scholarship", title: "Fulbright Egyptian Student Program – Master's Degree",
    organization: "The Binational Fulbright Commission in Egypt (U.S. Department of State and Government of Egypt)",
    academic_level: "master", field: "general", deadline: "2027-05-31",
    mandatory_requirements: [
      { kind: "nationality", allowed: ["Egypt"] },
      { kind: "current_level", allowed: ["bachelor"] },
      { kind: "language", language: "English", min_cefr: "B2" },
    ],
    required_documents: docs("transcript", "recommendation_letter", "language_certificate", "other"),
    preferred_qualifications: [
      { label: "Bachelor's grade of at least Good (humanities and social sciences) or Very Good (sciences)" },
      { label: "Must reside in Egypt throughout application, selection, placement and pre-departure" },
      { label: "Preference for applicants without prior significant U.S. or overseas experience" },
      { label: "Clinical or patient-contact programs are excluded" },
    ],
    official_url: "https://fulbright-egypt.org/program/student/", created_at: CREATED,
  },
  {
    id: id(3), type: "scholarship", title: "SI Scholarship for Global Professionals",
    organization: "Swedish Institute (Svenska institutet)",
    academic_level: "master", field: "general", deadline: "2027-02-24",
    mandatory_requirements: [
      {
        kind: "nationality",
        allowed: [
          "Armenia", "Azerbaijan", "Bangladesh", "Belarus", "Bolivia", "Brazil", "Colombia", "Ecuador", "Egypt",
          "Ethiopia", "Georgia", "Guatemala", "Indonesia", "Iraq", "Jordan", "Kenya", "Liberia", "Malaysia",
          "Mexico", "Moldova", "Morocco", "Nigeria", "Peru", "Philippines", "Rwanda", "Senegal", "South Africa",
          "Tanzania", "Thailand", "Uganda", "Ukraine", "Uzbekistan", "Vietnam", "Zambia",
        ],
      },
      { kind: "current_level", allowed: ["bachelor"] },
    ],
    required_documents: docs("cv", "recommendation_letter", "passport", "other"),
    preferred_qualifications: [
      { label: "Egypt: at least 3,000 hours of work experience before February 2027 (maximum 3 employers)" },
      { label: "Demonstrated leadership experience (employment, entrepreneurship or civil society)" },
      { label: "Admitted to an eligible Swedish Master's programme and liable to pay Swedish tuition fees" },
      { label: "No prior Swedish degree or 2+ years of cumulative residence in Sweden" },
    ],
    official_url: "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/", created_at: CREATED,
  },
  {
    id: id(4), type: "scholarship", title: "Stipendium Hungaricum",
    organization: "Tempus Public Foundation (Government of Hungary)",
    academic_level: "master", field: "general", deadline: "2027-01-15",
    mandatory_requirements: [{ kind: "current_level", allowed: ["bachelor"] }],
    required_documents: docs("motivation_letter", "transcript", "passport", "language_certificate", "other"),
    preferred_qualifications: [
      { label: "Must be nominated by your home country's Sending Partner" },
      { label: "Language level is set by the Hungarian host institution" },
    ],
    official_url: "https://apply.stipendiumhungaricum.hu/contents/content/33-sending-partners", created_at: CREATED,
  },
  {
    id: id(5), type: "scholarship", title: "Türkiye Scholarships (Türkiye Bursları)",
    organization: "Presidency for Turks Abroad and Related Communities (YTB), Republic of Türkiye",
    academic_level: "master", field: "general", deadline: "2027-02-20",
    mandatory_requirements: [
      { kind: "min_grade", value: 75, scale: 100 },
      { kind: "current_level", allowed: ["bachelor"] },
    ],
    required_documents: docs("motivation_letter", "transcript", "recommendation_letter", "passport", "language_certificate", "other"),
    preferred_qualifications: [
      { label: "Under 30 years old for Master's programmes" },
      { label: "Health Sciences (Medicine, Dentistry, Pharmacy) need at least 90%" },
      { label: "Not currently enrolled in a Turkish university at the same level of study" },
    ],
    official_url: "https://www.turkiyeburslari.gov.tr/scholarshipsprograms", created_at: CREATED,
  },
  {
    id: id(6), type: "scholarship", title: "France Excellence Eiffel Scholarship Program",
    organization: "French Ministry for Europe and Foreign Affairs (managed by Campus France)",
    academic_level: "master", field: "general", deadline: "2027-01-06",
    mandatory_requirements: [],
    required_documents: docs(),
    preferred_qualifications: [
      { label: "Up to 29 years old at Master's level" },
      { label: "Applications must be submitted by a French higher education institution; direct student applications are ineligible" },
      { label: "Cannot be combined with another French government, Erasmus+ or AUF scholarship" },
      { label: "7 priority fields: Biology and Health; Ecological Transition; Mathematics and Digital Sciences; Engineering Sciences; History, French Language and Civilization; Law and Political Science; Economics and Management" },
    ],
    official_url: "https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program", created_at: CREATED,
  },
  {
    id: id(7), type: "scholarship", title: "Commonwealth Master's Scholarships",
    organization: "Commonwealth Scholarship Commission in the UK (CSC), funded by UK FCDO",
    academic_level: "master", field: "general", deadline: "2026-10-20",
    mandatory_requirements: [
      {
        kind: "nationality",
        allowed: [
          "Bangladesh", "Belize", "Botswana", "Dominica", "Eswatini", "Fiji", "Gabon", "The Gambia", "Ghana", "Grenada",
          "Guyana", "India", "Jamaica", "Kenya", "Kiribati", "Lesotho", "Malawi", "Malaysia", "Maldives", "Mauritius",
          "Montserrat", "Mozambique", "Namibia", "Nauru", "Nigeria", "Pakistan", "Papua New Guinea", "Rwanda",
          "Saint Helena", "Saint Lucia", "Saint Vincent and The Grenadines", "Samoa", "Sierra Leone", "Solomon Islands",
          "South Africa", "Sri Lanka", "Tanzania", "Togo", "Tonga", "Tuvalu", "Uganda", "Vanuatu", "Zambia",
        ],
      },
      { kind: "current_level", allowed: ["bachelor"] },
    ],
    required_documents: docs("transcript", "recommendation_letter", "passport", "other"),
    preferred_qualifications: [
      { label: "First degree of at least upper second-class (2:1) honours, or a lower second plus a relevant postgraduate qualification" },
      { label: "Permanently resident in an eligible Commonwealth country" },
      { label: "Unable to afford UK study without the scholarship" },
      { label: "Must apply through an official nominating agency; no direct applications" },
      { label: "Commit to returning home after the scholarship; preference against funding a second Master's" },
    ],
    official_url: "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-masters-scholarships/", created_at: CREATED,
  },
  {
    id: id(8), type: "scholarship", title: "Gates Cambridge Scholarship",
    organization: "Gates Cambridge Trust (University of Cambridge)",
    academic_level: "master", field: "general", deadline: "2027-01-06",
    mandatory_requirements: [{ kind: "current_level", allowed: ["bachelor"] }],
    required_documents: docs("motivation_letter", "transcript", "recommendation_letter", "other"),
    preferred_qualifications: [
      { label: "Academic excellence and a strong justification for your course choice" },
      { label: "Commitment to improving the lives of others and capacity for leadership" },
      { label: "Citizen of any country outside the United Kingdom; excludes MBA, MFin, PGCE, MASt and similar courses" },
      { label: "PhD and research MPhil applicants must contact a supervisor" },
    ],
    official_url: "https://www.gatescambridge.org/apply/timeline/", created_at: CREATED,
  },
  {
    id: id(9), type: "scholarship", title: "Clarendon Fund Scholarships",
    organization: "University of Oxford (Clarendon Fund)",
    academic_level: "phd", field: "general", deadline: "2027-01-07",
    mandatory_requirements: [
      { kind: "min_grade", value: 3.7, scale: 4.0 },
      { kind: "current_level", allowed: ["bachelor", "master"] },
    ],
    required_documents: docs("transcript", "motivation_letter", "recommendation_letter", "other"),
    preferred_qualifications: [
      { label: "Outstanding academic record (first-class honours or equivalent) and future research potential" },
      { label: "No restrictions by nationality or country of residence; automatic consideration with your Oxford application" },
      { label: "Deadline depends on your course (December 2026 or January 2027)" },
    ],
    official_url: "https://www.ox.ac.uk/admissions/graduate/fees-and-funding/funding/clarendon/applicants", created_at: CREATED,
  },
  {
    id: id(10), type: "scholarship", title: "Knight-Hennessy Scholars",
    organization: "Stanford University",
    academic_level: "master", field: "general", deadline: "2026-10-06",
    mandatory_requirements: [{ kind: "current_level", allowed: ["bachelor"] }],
    required_documents: docs("cv", "transcript", "recommendation_letter", "motivation_letter", "language_certificate", "other"),
    preferred_qualifications: [
      { label: "First bachelor's degree earned in January 2020 or later for the 2027 cohort" },
      { label: "Independence of thought, purposeful leadership and a civic mindset" },
      { label: "No minimum grades; language scores follow the Stanford degree program (most require TOEFL iBT 90 or IELTS 7.0)" },
      { label: "Stanford cannot currently process applications from people in or ordinarily residing in Iran" },
    ],
    official_url: "https://knight-hennessy.stanford.edu/admission/preparing-your-applications/your-applications", created_at: CREATED,
  },
  {
    id: id(11), type: "scholarship", title: "Excellence Scholarship & Opportunity Programme (ESOP)",
    organization: "ETH Zurich",
    academic_level: "master", field: "general", deadline: "2027-11-30",
    mandatory_requirements: [
      { kind: "language", language: "English", min_cefr: "C1" },
      { kind: "current_level", allowed: ["bachelor"] },
    ],
    required_documents: docs("cv", "motivation_letter", "transcript", "recommendation_letter", "passport", "language_certificate", "other"),
    preferred_qualifications: [
      { label: "Top 10% of your Bachelor's programme (grade A)" },
      { label: "Independently written Master's thesis pre-proposal; 2 references from full professors" },
      { label: "Must not already hold or be enrolled in a Master's degree" },
      { label: "Available for a phone or video interview in February" },
      { label: "German C1 is accepted instead of English for some programmes" },
    ],
    official_url: "https://ethz.ch/students/en/studies/financial/scholarships/excellencescholarship.html", created_at: CREATED,
  },
  {
    id: id(12), type: "scholarship", title: "Japanese Government (Monbukagakusho: MEXT) Scholarship — Research Students",
    organization: "MEXT, Government of Japan (via Embassy of Japan in Egypt)",
    academic_level: "master", field: "general", deadline: "2027-05-14",
    mandatory_requirements: [
      { kind: "min_grade", value: 3.0, scale: 4.0 },
      { kind: "current_level", allowed: ["bachelor"] },
    ],
    required_documents: docs("transcript", "recommendation_letter", "language_certificate", "other"),
    preferred_qualifications: [
      { label: "Minimum grade is 75% or GPA 3.0 out of 4.0" },
      { label: "Under 35 years old as of April 1, 2027" },
      { label: "Must belong to a university or research institute, or be employed" },
      { label: "English certificate recommended, not mandatory (IELTS 6.0+, TOEFL iBT 79+ or CEFR B2+)" },
      { label: "Written exam and interview in Cairo" },
    ],
    official_url: "https://www.eg.emb-japan.go.jp/itpr_en/11_000001_00151.html", created_at: CREATED,
  },
  {
    id: id(13), type: "scholarship", title: "Chinese Government Scholarship (CGS)",
    organization: "China Scholarship Council (CSC), Government of China",
    academic_level: "master", field: "general", deadline: "2027-02-15",
    mandatory_requirements: [],
    required_documents: docs(),
    preferred_qualifications: [
      { label: "Deadline shown is from the Chinese Embassy in the U.S. (AY 2027/2028); other embassies may set different dates" },
    ],
    official_url: "https://us.china-embassy.gov.cn/eng/lxfw/studyinchina/chinesegovernmentscholarship/", created_at: CREATED,
  },
  {
    id: id(14), type: "scholarship", title: "Australia Awards Scholarships",
    organization: "Australian Government — Department of Foreign Affairs and Trade (DFAT)",
    academic_level: "master", field: "general", deadline: "2027-04-30",
    mandatory_requirements: [
      { kind: "language", language: "English", min_cefr: "B2" },
      { kind: "current_level", allowed: ["bachelor"] },
    ],
    required_documents: docs("recommendation_letter", "language_certificate", "other"),
    preferred_qualifications: [
      { label: "At least 25 years old as of February 1 of the start year" },
      { label: "At least 5 years of relevant post-graduate work experience and employed when applying" },
      { label: "Leadership and development impact in Africa; interview required" },
      { label: "Must not already hold or be undertaking a Master's degree" },
    ],
    official_url: "https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships-opening-and-closing-dates", created_at: CREATED,
  },
  {
    id: id(15), type: "scholarship", title: "Swiss Government Excellence Scholarships (PhD / Research Fellowship)",
    organization: "Swiss Federal Commission for Scholarships (FCS) / SERI",
    academic_level: "phd", field: "general", deadline: "2027-11-10",
    mandatory_requirements: [{ kind: "current_level", allowed: ["master"] }],
    required_documents: docs("cv", "motivation_letter", "other"),
    preferred_qualifications: [
      { label: "Maximum age 35 (born after 1991-12-31 for 2027–28)" },
      { label: "Must secure a Swiss professor or lab leader as supervisor before applying" },
      { label: "Priority to candidates who have not previously studied or researched in Switzerland" },
    ],
    official_url: "https://www.sbfi.admin.ch/en/swiss-government-excellence-scholarships", created_at: CREATED,
  },
  {
    id: id(16), type: "scholarship", title: "Marie Skłodowska-Curie Actions (MSCA) Doctoral Networks",
    organization: "European Commission (Horizon Europe)",
    academic_level: "phd", field: "general", deadline: "2027-11-23",
    mandatory_requirements: [{ kind: "current_level", allowed: ["master"] }],
    required_documents: docs(),
    preferred_qualifications: [
      { label: "Must not hold a doctoral degree and must enrol in a doctoral programme" },
      { label: "Must not have lived or worked in the recruiting country for more than 12 months in the 36 months before recruitment" },
      { label: "Apply to individual PhD vacancies of funded Doctoral Networks, listed on EURAXESS" },
    ],
    official_url: "https://marie-sklodowska-curie-actions.ec.europa.eu/actions/doctoral-networks", created_at: CREATED,
  },
  {
    id: id(17), type: "scholarship", title: "KAUST Fellowship (Master's Degree / M.S.)",
    organization: "King Abdullah University of Science and Technology (KAUST)",
    academic_level: "master", field: "engineering", deadline: "2027-01-03",
    mandatory_requirements: [
      { kind: "min_grade", value: 3.0, scale: 4.0 },
      { kind: "language", language: "English", min_cefr: "C1" },
      { kind: "current_level", allowed: ["bachelor"] },
    ],
    required_documents: docs("cv", "motivation_letter", "transcript", "recommendation_letter", "passport", "language_certificate"),
    preferred_qualifications: [
      { label: "At least 18 years old on entry" },
      { label: "Holistic review of research, publications, work experience, motivation and extracurriculars" },
      { label: "90% of admitted students hold a GPA above 3.3 (75% above 3.5)" },
      { label: "Externally sponsored students may not qualify for the fellowship" },
    ],
    official_url: "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines", created_at: CREATED,
  },
  {
    id: id(18), type: "internship", title: "CERN Summer Student Programme 2027 (Member and Non-Member State)",
    organization: "CERN (European Organization for Nuclear Research)",
    academic_level: "bachelor", field: "natural_sciences", deadline: "2027-01-21",
    mandatory_requirements: [{ kind: "current_level", allowed: ["high_school"] }],
    required_documents: docs("cv", "transcript", "recommendation_letter", "other"),
    preferred_qualifications: [
      { label: "Studying Physics, Engineering, Computer Science or Mathematics (Bachelor's or Master's, not PhD)" },
      { label: "At least 6 semesters of full-time university study completed" },
      { label: "Must stay enrolled full-time for the whole summer" },
      { label: "No previous Summer Student Programme and no more than 3 months at CERN under any other status" },
      { label: "Good knowledge of English" },
    ],
    official_url: "https://careers.cern/jobs/cern-summer-student-programme-2026-member-and-non-member-state/", created_at: CREATED,
  },
  {
    id: id(19), type: "internship", title: "DAAD RISE Germany (Research Internships in Science and Engineering)",
    organization: "German Academic Exchange Service (DAAD)",
    academic_level: "bachelor", field: "natural_sciences", deadline: "2027-11-30",
    mandatory_requirements: [{ kind: "current_level", allowed: ["high_school"] }],
    required_documents: docs("cv", "motivation_letter", "transcript", "recommendation_letter", "other"),
    preferred_qualifications: [
      { label: "Only for students enrolled at universities in the United States, Canada, the United Kingdom or Ireland; students at Egyptian universities are not eligible" },
      { label: "Sophomore year or above, studying biology, chemistry, computer science, engineering, earth sciences or physics" },
      { label: "3-month summer stay (earliest start May 15); up to 3 internship applications" },
      { label: "Must remain an undergraduate after returning to the home university" },
    ],
    official_url: "https://www.daad.de/rise/files/2026/10/RG-2027_Infosheet-for-students.pdf", created_at: CREATED,
  },
  {
    id: id(20), type: "internship", title: "Google Student Internships",
    organization: "Google LLC",
    academic_level: "bachelor", field: "computer_science", deadline: "2027-02-26",
    mandatory_requirements: [{ kind: "current_level", allowed: ["high_school"] }],
    required_documents: docs("cv", "transcript"),
    preferred_qualifications: [
      { label: "Currently enrolled in a Bachelor's or Master's in Computer Science or a related technical field" },
      { label: "Coding experience in languages such as C, C++, Java or Python" },
      { label: "Typically in the penultimate academic year or returning to the degree program after the internship" },
      { label: "Available full-time (for example 12 weeks) outside university term time; reviewed on a rolling basis" },
    ],
    official_url: "https://www.google.com/about/careers/applications/jobs/results/95046224276529862-software-engineering-intern-summer-2027", created_at: CREATED,
  },
];
