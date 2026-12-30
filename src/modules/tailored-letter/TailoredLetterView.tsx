"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, UserRound } from "lucide-react";
import { Badge, Button, Card, Input, Spinner } from "@/components/ui";
import { EDUCATION_LEVEL_LABELS, TARGET_LEVEL_LABELS } from "@/lib/enums";
import { AiRequestError, postAi } from "@/lib/p3/ai-client";
import {
  LETTER_TONE_LABELS,
  LETTER_TONES,
  MAX_ANSWER_CHARS,
  type LetterResponse,
  type LetterTone,
  type TailoredLetterRequest,
} from "@/lib/p3/ai-contracts";
import { cn } from "@/lib/utils";
import { ErrorNotice, errorMessage, LoadingBlock } from "@/modules/compatibility/ui";
import { listOpportunities } from "@/repos/opportunities";
import { getProfile } from "@/repos/profile";
import type { Opportunity, Profile } from "@/types";
import { OpportunityContextCard } from "./OpportunityContextCard";
import {
  buildInitialProfileFields,
  extractKeyRequirements,
  extractPreferredQualifications,
  formatProfileLanguages,
  inferOpportunityCountry,
  type ProfileFormFields,
} from "./opportunity-meta";
import { OpportunityPicker } from "./OpportunityPicker";
import { OutputPanel } from "./OutputPanel";

const TONE_DESCRIPTIONS: Record<LetterTone, string> = {
  academic_formal: "Scholarly, structured, and polished",
  enthusiastic_driven: "Energetic, proactive, and forward-looking",
  concise_direct: "Crisp, focused, and high-impact",
};

const textareaClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export function TailoredLetterView() {
  const searchParams = useSearchParams();
  const urlOpportunityId = searchParams.get("opportunityId");

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profileWarning, setProfileWarning] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [missingUrlId, setMissingUrlId] = useState<string | null>(null);
  const initializedFromUrl = useRef(false);

  const [fields, setFields] = useState<ProfileFormFields>({
    fullName: "",
    university: "",
    major: "",
    gpa: "",
    skillsAndProjects: "",
  });
  const [tone, setTone] = useState<LetterTone>("academic_formal");
  const [personalHighlight, setPersonalHighlight] = useState("");

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<AiRequestError | null>(null);
  const [letterText, setLetterText] = useState("");
  const [demo, setDemo] = useState(false);
  const [generatedForTitle, setGeneratedForTitle] = useState<string | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setProfileWarning(null);
    try {
      const [oppsResult, profileResult] = await Promise.allSettled([listOpportunities({ includeExpired: true }), getProfile()]);

      if (oppsResult.status === "rejected") {
        throw oppsResult.reason;
      }
      setOpportunities(oppsResult.value);

      if (profileResult.status === "fulfilled") {
        const prof = profileResult.value;
        setProfile(prof);
        const initial = buildInitialProfileFields(prof);
        setFields((prev) => ({
          fullName: prev.fullName || initial.fullName,
          university: prev.university || initial.university,
          major: prev.major || initial.major,
          gpa: prev.gpa || initial.gpa,
          skillsAndProjects: prev.skillsAndProjects || initial.skillsAndProjects,
        }));
      } else {
        setProfileWarning(errorMessage(profileResult.reason));
      }
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Sync ?opportunityId=<id> once opportunities are loaded (or when query param changes)
  useEffect(() => {
    if (!opportunities.length || !urlOpportunityId) return;
    const match = opportunities.find((o) => o.id === urlOpportunityId);
    if (match) {
      setSelectedId(match.id);
      setMissingUrlId(null);
      initializedFromUrl.current = true;
    } else if (!initializedFromUrl.current) {
      setMissingUrlId(urlOpportunityId);
      initializedFromUrl.current = true;
    }
  }, [opportunities, urlOpportunityId]);

  const selectedOpportunity = useMemo(
    () => opportunities.find((o) => o.id === selectedId) ?? null,
    [opportunities, selectedId],
  );

  const autoFilledCount = useMemo(() => {
    if (!profile) return 0;
    const init = buildInitialProfileFields(profile);
    return [init.fullName, init.major, init.gpa, init.skillsAndProjects].filter(Boolean).length;
  }, [profile]);

  const handleGenerate = async () => {
    if (!selectedOpportunity || generating) return;
    setGenerating(true);
    setGenError(null);

    const extraExperiences = fields.skillsAndProjects
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 15);

    const payload: TailoredLetterRequest = {
      mode: "tailored",
      tone,
      opportunity: {
        id: selectedOpportunity.id,
        title: selectedOpportunity.title,
        organization: selectedOpportunity.organization,
        type: selectedOpportunity.type,
        academic_level: selectedOpportunity.academic_level,
        field: selectedOpportunity.field,
        country: inferOpportunityCountry(selectedOpportunity),
        deadline: selectedOpportunity.deadline,
        requirements: extractKeyRequirements(selectedOpportunity),
        preferred_qualifications: extractPreferredQualifications(selectedOpportunity).slice(0, 6),
      },
      profile: {
        full_name: fields.fullName.trim() || undefined,
        university: fields.university.trim() || undefined,
        major: fields.major.trim() || undefined,
        gpa: fields.gpa.trim() || undefined,
        current_level: profile?.current_level ? EDUCATION_LEVEL_LABELS[profile.current_level] : undefined,
        target_level: profile?.target_level ? TARGET_LEVEL_LABELS[profile.target_level] : undefined,
        nationality: profile?.nationality?.trim() || undefined,
        languages: formatProfileLanguages(profile),
        skills: profile?.skills?.length ? profile.skills : undefined,
        experiences: extraExperiences.length ? extraExperiences : undefined,
        career_objective: profile?.career_objective?.trim() || undefined,
      },
      personal_highlight: personalHighlight.trim() || undefined,
    };

    try {
      const res = await postAi<LetterResponse>("/api/ai/letter", payload);
      setLetterText(res.text);
      setDemo(res.demo);
      setGeneratedForTitle(selectedOpportunity.title);
      if (window.innerWidth < 1024) {
        setTimeout(() => outputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      }
    } catch (err) {
      setGenError(err instanceof AiRequestError ? err : new AiRequestError("Could not generate the letter.", 0));
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingBlock label="Loading opportunities and your profile…" />;

  if (loadError) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <ErrorNotice title="We couldn't load the Specialized Motivation Letter tool" message={loadError} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">Specialized Motivation Letter</h1>
            <Badge tone="blue">Opportunity-Tailored</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Pick any of our {opportunities.length} scholarships or internships and generate a letter tailored directly to
            its requirements and your profile.
          </p>
        </div>
        <Link href="/letter-assistant" className="text-xs font-medium text-indigo-600 hover:underline">
          Looking for the 9-question Letter Assistant?
        </Link>
      </div>

      {profileWarning && (
        <ErrorNotice
          title="Your profile couldn't be auto-filled"
          message={`${profileWarning} You can still enter your details below or leave blanks for [bracketed placeholders].`}
          onRetry={loadData}
        />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left column: Picker, Live Context, Profile & Tone Inputs */}
        <div className="space-y-5 lg:col-span-6">
          <OpportunityPicker
            opportunities={opportunities}
            selectedId={selectedId}
            disabled={generating}
            missingUrlId={missingUrlId}
            onSelect={(opp) => {
              setSelectedId(opp.id);
              setMissingUrlId(null);
            }}
          />

          <OpportunityContextCard opportunity={selectedOpportunity} />

          <Card className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">2. Your details &amp; preferences</h2>
                <p className="text-xs text-slate-500">
                  {autoFilledCount > 0
                    ? "Auto-filled from your profile. Leave any blank if you want a clean [bracketed placeholder]."
                    : "Fill in what you'd like included. Missing fields will use clean [bracketed placeholders]."}
                </p>
              </div>
              <Link
                href="/profile"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <UserRound size={13} /> Edit profile
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Full name"
                name="tailored-full-name"
                value={fields.fullName}
                maxLength={120}
                disabled={generating}
                placeholder="e.g. Amina Hassan"
                onChange={(e) => setFields((f) => ({ ...f, fullName: e.target.value }))}
              />
              <Input
                label="University / Institution"
                name="tailored-university"
                value={fields.university}
                maxLength={160}
                disabled={generating}
                placeholder="e.g. Cairo University (or leave blank)"
                onChange={(e) => setFields((f) => ({ ...f, university: e.target.value }))}
              />
              <Input
                label="Major / Field of study"
                name="tailored-major"
                value={fields.major}
                maxLength={160}
                disabled={generating}
                placeholder="e.g. Computer Science"
                onChange={(e) => setFields((f) => ({ ...f, major: e.target.value }))}
              />
              <Input
                label="GPA / Grade average"
                name="tailored-gpa"
                value={fields.gpa}
                maxLength={60}
                disabled={generating}
                placeholder="e.g. 3.7 / 4.0"
                onChange={(e) => setFields((f) => ({ ...f, gpa: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tailored-skills-projects" className="block text-sm font-medium text-slate-700">
                Skills, experiences &amp; projects <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <textarea
                id="tailored-skills-projects"
                value={fields.skillsAndProjects}
                maxLength={MAX_ANSWER_CHARS}
                rows={4}
                disabled={generating}
                placeholder="Auto-pulled from your profile when available. Add or edit skills, internships, research, or projects you want highlighted."
                onChange={(e) => setFields((f) => ({ ...f, skillsAndProjects: e.target.value }))}
                className={textareaClass}
              />
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <span className="block text-sm font-medium text-slate-800">Tone</span>
              <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Letter tone">
                {LETTER_TONES.map((t) => {
                  const active = tone === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={generating}
                      onClick={() => setTone(t)}
                      className={cn(
                        "rounded-lg border p-3 text-left transition disabled:opacity-50",
                        active
                          ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                      )}
                    >
                      <p className={cn("text-xs font-semibold", active ? "text-indigo-900" : "text-slate-900")}>
                        {LETTER_TONE_LABELS[t]}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{TONE_DESCRIPTIONS[t]}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-4">
              <label htmlFor="tailored-highlight" className="block text-sm font-medium text-slate-800">
                Personal Highlight / Focus <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <p className="text-xs text-slate-500">
                Mention a standout project, achievement, research interest, or why this specific program matters to you.
              </p>
              <textarea
                id="tailored-highlight"
                value={personalHighlight}
                maxLength={MAX_ANSWER_CHARS}
                rows={3}
                disabled={generating}
                placeholder="e.g. I led a 4-person capstone project on solar microgrids and want to expand that research through this fellowship's energy systems track."
                onChange={(e) => setPersonalHighlight(e.target.value)}
                className={textareaClass}
              />
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <Button
                type="button"
                onClick={handleGenerate}
                disabled={generating || !selectedOpportunity}
                className="w-full sm:w-auto"
              >
                {generating ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : <Sparkles size={15} />}
                {generating
                  ? "Generating Specialized Letter…"
                  : letterText
                    ? "Generate New Draft"
                    : "Generate Specialized Letter"}
              </Button>
              {!selectedOpportunity && (
                <p className="text-xs text-slate-500">Select an opportunity above to enable generation.</p>
              )}
              <p className="text-xs text-slate-500">
                The AI never invents fake credentials—any missing info is marked with clean [bracketed placeholders].
              </p>
            </div>
          </Card>
        </div>

        {/* Right column: Side-by-side Output Panel */}
        <div ref={outputRef} className="lg:sticky lg:top-6 lg:col-span-6">
          <OutputPanel
            letterText={letterText}
            onChangeText={setLetterText}
            demo={demo}
            generating={generating}
            error={genError}
            selectedTitle={selectedOpportunity?.title ?? null}
            generatedForTitle={generatedForTitle}
            tone={tone}
            canRegenerate={Boolean(selectedOpportunity)}
            onRegenerate={handleGenerate}
          />
        </div>
      </div>
    </div>
  );
}
