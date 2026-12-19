import { Suspense } from "react";
import { TodayView } from "@/components/life/today-view";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#5f6368]">Loading</p>}>
      <TodayView />
    </Suspense>
  );
}
