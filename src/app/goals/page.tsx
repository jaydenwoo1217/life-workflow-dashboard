import { Suspense } from "react";
import { GoalsView } from "@/components/life/goals-view";

export default function GoalsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading…</p>}>
      <GoalsView />
    </Suspense>
  );
}
