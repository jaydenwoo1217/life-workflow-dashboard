import { Suspense } from "react";
import { TodayView } from "@/components/life/today-view";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[var(--ink-soft)]">Loading Orbit…</p>}>
      <TodayView />
    </Suspense>
  );
}
