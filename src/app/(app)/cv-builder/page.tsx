import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { CvBuilderView } from "@/modules/cv-builder/CvBuilderView";

export default function CvBuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[45vh] items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <CvBuilderView />
    </Suspense>
  );
}
