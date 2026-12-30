"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui";

interface TagInputProps {
  label: string;
  placeholder: string;
  values: string[];
  onChange: (next: string[]) => void;
  helperText?: string;
}

export function TagInput({ label, placeholder, values, onChange, helperText }: TagInputProps) {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [duplicateHint, setDuplicateHint] = useState(false);

  function addTag() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const exists = values.some((v) => v.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setDuplicateHint(true);
      setDraft("");
      return;
    }
    setDuplicateHint(false);
    onChange([...values, trimmed]);
    setDraft("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  }

  function removeTag(index: number) {
    setDuplicateHint(false);
    onChange(values.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (duplicateHint) setDuplicateHint(false);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <Button type="button" variant="secondary" onClick={addTag} disabled={!draft.trim()} className="shrink-0">
          <Plus size={16} aria-hidden /> Add
        </Button>
      </div>
      {duplicateHint && <p className="text-xs text-amber-700">Already added to this list.</p>}
      {helperText && <p className="text-xs text-slate-500">{helperText}</p>}
      {values.length > 0 ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800"
            >
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => removeTag(idx)}
                className="rounded-full p-0.5 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <X size={12} aria-hidden />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400">None added yet.</p>
      )}
    </div>
  );
}
