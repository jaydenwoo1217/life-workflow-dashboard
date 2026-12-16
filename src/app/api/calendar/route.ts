import { getCalendarPayload } from "@/lib/calendar";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const days = Number(searchParams.get("days") ?? "7");
  const payload = await getCalendarPayload(
    Number.isFinite(days) ? Math.min(Math.max(days, 1), 30) : 7,
  );
  return Response.json(payload, {
    headers: { "cache-control": "private, no-store" },
  });
}
