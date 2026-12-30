import { Suspense } from "react";
import { LoadingBlock } from "@/modules/compatibility/ui";
import { TailoredLetterView } from "@/modules/tailored-letter/TailoredLetterView";

export default function TailoredLetterPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading Specialized Motivation Letter…" />}>
      <TailoredLetterView />
    </Suspense>
  );
}
