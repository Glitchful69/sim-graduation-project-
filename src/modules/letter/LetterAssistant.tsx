"use client";
// OWNER: P3. Letter Assistant: field -> 6 general + 3 field-specific questions (+ optional extras) -> AI letter.
import { useCallback, useEffect, useRef, useState } from "react";
import { PenLine } from "lucide-react";
import { Button, Card, Select, Spinner } from "@/components/ui";
import { FIELD_LABELS, toOptions, type Field } from "@/lib/enums";
import { aiErrorTitle, AiRequestError, postAi } from "@/lib/p3/ai-client";
import { MAX_ANSWER_CHARS, type LetterRequest, type LetterResponse } from "@/lib/p3/ai-contracts";
import {
  ABROAD_KEY,
  ABROAD_SUB_PROMPT,
  FIELD_QUESTIONS,
  FREE_TEXT_KEY,
  FREE_TEXT_PROMPT,
  GENERAL_QUESTIONS,
  prefillFromProfile,
  requiredKeys,
  type LetterQuestion,
  type QuestionKey,
} from "@/lib/p3/letter-questions";
import { cn } from "@/lib/utils";
import { ErrorNotice, errorMessage, LoadingBlock } from "@/modules/compatibility/ui";
import { getProfile } from "@/repos/profile";
import type { Profile } from "@/types";
import { LetterResult } from "./LetterResult";

type GeneralKey = "q1" | "q2" | "q3" | "q4" | "q5" | "q6";
type FieldKey = "q7" | "q8" | "q9";

const textareaClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

function QuestionField({
  number,
  question,
  value,
  error,
  disabled,
  onChange,
  children,
}: {
  number: number;
  question: LetterQuestion;
  value: string;
  error?: boolean;
  disabled?: boolean;
  onChange: (v: string) => void;
  children?: React.ReactNode;
}) {
  const id = `letter-${question.key}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {number}. {question.label}{" "}
        {question.optional ? (
          <span className="font-normal text-slate-500">(optional)</span>
        ) : (
          <span className="text-red-600" aria-hidden>
            *
          </span>
        )}
      </label>
      {question.help && <p className="text-xs text-slate-500">{question.help}</p>}
      <textarea
        id={id}
        value={value}
        maxLength={MAX_ANSWER_CHARS}
        rows={3}
        disabled={disabled}
        aria-invalid={error || undefined}
        onChange={(e) => onChange(e.target.value)}
        className={cn(textareaClass, error && "border-red-500", "disabled:bg-slate-50 disabled:text-slate-500")}
      />
      {error && <p className="text-xs text-red-600">Please answer this question.</p>}
      {children}
    </div>
  );
}

export function LetterAssistant() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [field, setField] = useState<Field>("general");
  const [general, setGeneral] = useState<Record<GeneralKey, string>>({ q1: "", q2: "", q3: "", q4: "", q5: "", q6: "" });
  // Field-specific answers are kept per field, so switching fields doesn't lose work.
  const [byField, setByField] = useState<Partial<Record<Field, Record<FieldKey, string>>>>({});
  const [abroadOn, setAbroadOn] = useState(false);
  const [abroad, setAbroad] = useState("");
  const [freeText, setFreeText] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<AiRequestError | null>(null);
  const [letter, setLetter] = useState<{
    generation: number;
    text: string;
    demo: boolean;
    field: Field;
    answers: Record<string, string>;
  } | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const loadProfile = useCallback(async () => {
    setLoadingProfile(true);
    setProfileError(null);
    try {
      const prof = await getProfile();
      setProfile(prof);
      if (prof?.intended_field) setField(prof.intended_field);
      const pre = prefillFromProfile(prof);
      // Only fill empty answers: never overwrite what the student already typed.
      setGeneral((g) => ({ ...g, q1: g.q1 || pre.q1 || "", q2: g.q2 || pre.q2 || "" }));
    } catch (err) {
      setProfileError(errorMessage(err));
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const fieldAnswers = byField[field] ?? { q7: "", q8: "", q9: "" };
  const allAnswers: Record<QuestionKey, string> = { ...general, ...fieldAnswers };
  const missing = requiredKeys(field).filter((k) => !allAnswers[k].trim());

  const generate = async () => {
    if (generating) return;
    setShowErrors(true);
    if (missing.length) {
      document.getElementById(`letter-${missing[0]}`)?.focus();
      return;
    }
    const answers: LetterRequest["answers"] = {
      ...allAnswers,
      ...(abroadOn && abroad.trim() ? { q5_abroad: abroad } : {}),
      ...(freeText.trim() ? { free_text: freeText } : {}),
    };
    setGenerating(true);
    setGenError(null);
    try {
      const res = await postAi<LetterResponse>("/api/ai/letter", {
        field,
        full_name: profile?.full_name?.trim() || undefined,
        answers,
      } satisfies LetterRequest);
      const stored: Record<string, string> = { ...allAnswers };
      if (answers.q5_abroad) stored[ABROAD_KEY] = answers.q5_abroad;
      if (answers.free_text) stored[FREE_TEXT_KEY] = answers.free_text;
      setLetter((prev) => ({ generation: (prev?.generation ?? 0) + 1, text: res.text, demo: res.demo, field, answers: stored }));
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (err) {
      setGenError(err instanceof AiRequestError ? err : new AiRequestError("Could not generate the letter.", 0));
    } finally {
      setGenerating(false);
    }
  };

  if (loadingProfile) return <LoadingBlock label="Loading your profile…" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Letter Assistant</h1>
        <p className="mt-1 text-sm text-slate-600">
          Answer a few questions and SIMS drafts a motivation letter using only what you write. You can edit everything.
        </p>
      </div>

      {profileError && (
        <ErrorNotice
          title="We couldn't load your profile, so nothing is pre-filled"
          message={`${profileError} You can still answer the questions yourself.`}
          onRetry={loadProfile}
        />
      )}

      <Card className="space-y-6">
        <Select
          label="Field of study"
          name="letter-field"
          options={toOptions(FIELD_LABELS)}
          value={field}
          disabled={generating}
          onChange={(e) => setField(e.target.value as Field)}
          className="max-w-sm"
        />

        <section className="space-y-5">
          <h2 className="font-semibold text-slate-900">About you</h2>
          {GENERAL_QUESTIONS.map((q, i) => (
            <QuestionField
              key={q.key}
              number={i + 1}
              question={q}
              value={general[q.key as GeneralKey]}
              error={showErrors && missing.includes(q.key)}
              disabled={generating}
              onChange={(v) => setGeneral((g) => ({ ...g, [q.key]: v }))}
            >
              {q.key === "q5" && (
                <div className="space-y-2 rounded-lg bg-slate-50 p-3">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={abroadOn}
                      disabled={generating}
                      onChange={(e) => setAbroadOn(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    {ABROAD_SUB_PROMPT.toggleLabel}
                  </label>
                  {abroadOn && (
                    <>
                      <label htmlFor="letter-q5-abroad" className="block text-sm text-slate-700">
                        {ABROAD_SUB_PROMPT.label}
                      </label>
                      <textarea
                        id="letter-q5-abroad"
                        value={abroad}
                        maxLength={MAX_ANSWER_CHARS}
                        rows={2}
                        disabled={generating}
                        placeholder={ABROAD_SUB_PROMPT.placeholder}
                        onChange={(e) => setAbroad(e.target.value)}
                        className={cn(textareaClass, "disabled:bg-slate-50 disabled:text-slate-500")}
                      />
                    </>
                  )}
                </div>
              )}
            </QuestionField>
          ))}
        </section>

        <section className="space-y-5 border-t border-slate-100 pt-5">
          <h2 className="font-semibold text-slate-900">About {FIELD_LABELS[field]}</h2>
          {FIELD_QUESTIONS[field].map((q, i) => (
            <QuestionField
              key={`${field}-${q.key}`}
              number={GENERAL_QUESTIONS.length + i + 1}
              question={q}
              value={fieldAnswers[q.key as FieldKey]}
              error={showErrors && missing.includes(q.key)}
              disabled={generating}
              onChange={(v) => setByField((b) => ({ ...b, [field]: { ...fieldAnswers, [q.key]: v } }))}
            />
          ))}
        </section>

        <section className="space-y-1.5 border-t border-slate-100 pt-5">
          <label htmlFor="letter-free-text" className="block text-sm font-medium text-slate-800">
            {FREE_TEXT_PROMPT.label}
          </label>
          <textarea
            id="letter-free-text"
            value={freeText}
            maxLength={MAX_ANSWER_CHARS}
            rows={3}
            disabled={generating}
            placeholder={FREE_TEXT_PROMPT.placeholder}
            onChange={(e) => setFreeText(e.target.value)}
            className={cn(textareaClass, "disabled:bg-slate-50 disabled:text-slate-500")}
          />
        </section>

        <div className="space-y-3 border-t border-slate-100 pt-5">
          {showErrors && missing.length > 0 && (
            <p className="text-sm text-red-700">Please answer the required questions marked with *.</p>
          )}
          {genError && (
            <ErrorNotice
              title={aiErrorTitle(genError, "We couldn't generate your letter")}
              message={genError.message}
              onRetry={genError.retryable ? generate : undefined}
            />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={generate} disabled={generating}>
              {generating ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : <PenLine size={15} />}
              {generating ? "Writing your letter…" : letter ? "Generate again" : "Generate letter"}
            </Button>
            <span className="text-xs text-slate-500">
              Your answers are sent to the AI only to write this letter. It is told not to invent anything.
            </span>
          </div>
          {letter && (
            <p className="text-xs text-amber-700">Generating again replaces the letter below, including your edits.</p>
          )}
        </div>
      </Card>

      {letter && (
        <div ref={resultRef}>
          <LetterResult
            // Each generation starts a fresh document (new save state); edits keep the same key.
            key={letter.generation}
            text={letter.text}
            demo={letter.demo}
            field={letter.field}
            answers={letter.answers}
            onChange={(text) => setLetter((l) => (l ? { ...l, text } : l))}
          />
        </div>
      )}
    </div>
  );
}
