"use client";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, ChevronUp, Globe, Search, X } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { FIELD_LABELS, OPPORTUNITY_TYPE_LABELS, TARGET_LEVEL_LABELS, type OpportunityType } from "@/lib/enums";
import { cn } from "@/lib/utils";
import type { Opportunity } from "@/types";
import { inferOpportunityCountry } from "./opportunity-meta";

type TypeFilter = "all" | OpportunityType;

interface OpportunityPickerProps {
  opportunities: Opportunity[];
  selectedId: string | null;
  onSelect: (opportunity: Opportunity) => void;
  disabled?: boolean;
  missingUrlId?: string | null;
}

export function OpportunityPicker({
  opportunities,
  selectedId,
  onSelect,
  disabled,
  missingUrlId,
}: OpportunityPickerProps) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [isOpen, setIsOpen] = useState(!selectedId);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  const selected = useMemo(
    () => opportunities.find((o) => o.id === selectedId) ?? null,
    [opportunities, selectedId],
  );

  const showList = isOpen || !selected || query.trim().length > 0;

  useEffect(() => {
    if (isOpen && selected) {
      searchInputRef.current?.focus();
    }
  }, [isOpen, selected]);

  const handlePickerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape") return;
    if (query.trim().length > 0) {
      e.preventDefault();
      setQuery("");
      searchInputRef.current?.focus();
      return;
    }
    if (selected && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      toggleButtonRef.current?.focus();
    }
  };

  const counts = useMemo(() => {
    let scholarship = 0;
    let internship = 0;
    for (const o of opportunities) {
      if (o.type === "scholarship") scholarship += 1;
      else if (o.type === "internship") internship += 1;
    }
    return { all: opportunities.length, scholarship, internship };
  }, [opportunities]);

  const enriched = useMemo(
    () =>
      opportunities.map((opp) => ({
        opp,
        country: inferOpportunityCountry(opp),
      })),
    [opportunities],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched.filter(({ opp, country }) => {
      if (typeFilter !== "all" && opp.type !== typeFilter) return false;
      if (!q) return true;
      const hay = [
        opp.title,
        opp.organization,
        country,
        OPPORTUNITY_TYPE_LABELS[opp.type],
        TARGET_LEVEL_LABELS[opp.academic_level],
        FIELD_LABELS[opp.field],
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [enriched, query, typeFilter]);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">1. Choose an opportunity</h2>
          <p className="text-xs text-slate-500">
            Search across all {opportunities.length} scholarships and internships in the database.
          </p>
        </div>
        {selected && (
          <button
            ref={toggleButtonRef}
            type="button"
            disabled={disabled}
            aria-expanded={showList}
            onClick={() => setIsOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
          >
            {showList ? (
              <>
                Hide list <ChevronUp size={14} />
              </>
            ) : (
              <>
                Change opportunity <ChevronDown size={14} />
              </>
            )}
          </button>
        )}
      </div>

      {missingUrlId && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          The linked opportunity could not be found. Select an opportunity from the list below.
        </p>
      )}

      {selected && !showList && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-indigo-950">{selected.title}</p>
            <p className="truncate text-xs text-indigo-800/80">{selected.organization}</p>
          </div>
          <Badge tone="blue">Selected</Badge>
        </div>
      )}

      {showList && (
        <div className="space-y-3" onKeyDown={handlePickerKeyDown}>
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              disabled={disabled}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by program name, organization, country, or field…"
              aria-label="Search opportunities"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by opportunity type">
              {(
                [
                  { value: "all", label: `All (${counts.all})` },
                  { value: "scholarship", label: `Scholarships (${counts.scholarship})` },
                  { value: "internship", label: `Internships (${counts.internship})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  disabled={disabled}
                  onClick={() => setTypeFilter(tab.value)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition",
                    typeFilter === tab.value
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">
              Showing {filtered.length} of {opportunities.length}
            </span>
          </div>

          <div
            role="listbox"
            aria-label="Available opportunities"
            className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white"
          >
            {filtered.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                No opportunities match &ldquo;{query}&rdquo;. Try a different keyword or clear the filter.
              </div>
            ) : (
              filtered.map(({ opp, country }) => {
                const isSelected = opp.id === selectedId;
                return (
                  <button
                    key={opp.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={disabled}
                    onClick={() => {
                      onSelect(opp);
                      setIsOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-left transition",
                      isSelected ? "bg-indigo-50/80" : "hover:bg-slate-50",
                      disabled && "cursor-not-allowed opacity-60",
                    )}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={cn("truncate text-sm font-medium", isSelected ? "text-indigo-900" : "text-slate-900")}>
                          {opp.title}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500">{opp.organization}</p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <Badge tone={opp.type === "scholarship" ? "blue" : "green"}>
                          {OPPORTUNITY_TYPE_LABELS[opp.type]}
                        </Badge>
                        <Badge>{TARGET_LEVEL_LABELS[opp.academic_level]}</Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Globe size={12} aria-hidden /> {country}
                        </span>
                      </div>
                    </div>
                    {isSelected && <Check size={16} className="mt-1 shrink-0 text-indigo-600" aria-hidden />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
