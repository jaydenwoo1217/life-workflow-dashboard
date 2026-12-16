import { Suspense } from "react";
import { ExamsView } from "@/components/life/exams-view";

export default function ExamsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading…</p>}>
      <ExamsView />
    </Suspense>
  );
}
