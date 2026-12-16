import { Suspense } from "react";
import { CalendarView } from "@/components/life/calendar-view";

export default function CalendarPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading…</p>}>
      <CalendarView />
    </Suspense>
  );
}
