"use client";
// OWNER: P3. Rule-based check of an opportunity's required document types against one package.
// Packages and documents are read through P4's packages repo.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleCheck, CircleX } from "lucide-react";
import { Card, Select, Spinner } from "@/components/ui";
import { DOC_TYPE_LABELS } from "@/lib/enums";
import { listDocuments, listPackages } from "@/repos/packages";
import type { ApplicationPackage, Document, Opportunity } from "@/types";
import { checkRequiredDocuments } from "./api";
import { ErrorNotice, errorMessage } from "./ui";

export function RequiredDocumentsCheck({ opportunity }: { opportunity: Opportunity }) {
  const required = useMemo(() => opportunity.required_documents ?? [], [opportunity.required_documents]);
  const [packages, setPackages] = useState<ApplicationPackage[] | null>(null);
  const [packagesError, setPackagesError] = useState<string | null>(null);
  const [packageId, setPackageId] = useState("");
  const [docs, setDocs] = useState<Document[] | null>(null);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [docsAttempt, setDocsAttempt] = useState(0);

  const loadPackages = useCallback(async () => {
    setPackages(null);
    setPackagesError(null);
    try {
      const list = await listPackages();
      setPackages(list);
      // Preselect a package that was created for this opportunity, if there is one.
      const linked = list.find((p) => p.opportunity_id === opportunity.id);
      if (linked) setPackageId((current) => current || linked.id);
    } catch (err) {
      setPackagesError(errorMessage(err));
    }
  }, [opportunity.id]);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  useEffect(() => {
    if (!packageId) {
      setDocs(null);
      return;
    }
    let active = true;
    setDocsLoading(true);
    setDocsError(null);
    listDocuments({ package_id: packageId })
      .then((d) => active && setDocs(d))
      .catch((err) => active && setDocsError(errorMessage(err)))
      .finally(() => active && setDocsLoading(false));
    return () => {
      active = false;
    };
  }, [packageId, docsAttempt]);

  const check = useMemo(() => (docs ? checkRequiredDocuments(required, docs) : null), [docs, required]);

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Required documents</h2>
        <p className="text-xs text-slate-500">
          A simple check of document types in a package. It does not review the documents&apos; content.
        </p>
      </div>

      {required.length === 0 ? (
        <p className="text-sm text-slate-600">This opportunity doesn&apos;t list any required documents.</p>
      ) : (
        <>
          {packagesError ? (
            <ErrorNotice title="We couldn't load your application packages" message={packagesError} onRetry={loadPackages} />
          ) : packages === null ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Spinner /> Loading your packages…
            </div>
          ) : packages.length === 0 ? (
            <p className="text-sm text-slate-600">
              You don&apos;t have any application packages yet.{" "}
              <Link href="/workspace" className="font-medium text-indigo-600 hover:underline">
                Create one in My Applications
              </Link>{" "}
              to check it against this list.
            </p>
          ) : (
            <Select
              label="Check against package"
              name="package"
              placeholder="Choose a package…"
              options={packages.map((p) => ({ value: p.id, label: p.name }))}
              value={packageId}
              onChange={(e) => setPackageId(e.target.value)}
              className="max-w-md"
            />
          )}

          {docsError && (
            <ErrorNotice
              title="We couldn't load this package's documents"
              message={docsError}
              onRetry={() => setDocsAttempt((n) => n + 1)}
            />
          )}

          {docsLoading ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Spinner /> Checking documents…
            </div>
          ) : (
            <ul className="space-y-2">
              {required.map((t) => {
                const present = check?.present.includes(t);
                return (
                  <li key={t} className="flex items-center gap-2 text-sm">
                    {check ? (
                      present ? (
                        <CircleCheck size={18} className="text-emerald-600" aria-label="In package" role="img" />
                      ) : (
                        <CircleX size={18} className="text-red-600" aria-label="Missing" role="img" />
                      )
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" aria-hidden />
                    )}
                    <span className="text-slate-800">{DOC_TYPE_LABELS[t]}</span>
                    {check && !present && <span className="text-xs text-red-700">Missing</span>}
                  </li>
                );
              })}
            </ul>
          )}

          {check && !docsLoading && (
            <p className={check.missing.length ? "text-sm text-amber-800" : "text-sm text-emerald-700"}>
              {check.missing.length === 0 ? (
                "All required documents are in this package."
              ) : (
                <>
                  Missing {check.missing.length} of {required.length}.{" "}
                  <Link href="/workspace" className="font-medium text-indigo-600 hover:underline">
                    Add documents in My Applications
                  </Link>
                </>
              )}
            </p>
          )}
        </>
      )}
    </Card>
  );
}
