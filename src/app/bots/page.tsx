import { Suspense } from "react";
import { BotsView } from "@/components/life/bots-view";

export default function BotsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading…</p>}>
      <BotsView />
    </Suspense>
  );
}
