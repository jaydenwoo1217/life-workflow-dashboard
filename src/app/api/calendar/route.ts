import { requireIdentity } from "../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { getCalendarPayload } from "@/lib/calendar";
import {
  deleteCalendarEvent,
  upsertCalendarEvent,
} from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const days = Number(searchParams.get("days") ?? "7");
  const start = searchParams.get("start") ?? undefined;
  const payload = await getCalendarPayload(
    request,
    Number.isFinite(days) ? Math.min(Math.max(days, 1), 42) : 7,
    start,
  );
  if (payload instanceof Response) return payload;
  return Response.json(payload, {
    headers: { "cache-control": "private, no-store" },
  });
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json()) as Record<string, unknown>;
  const event = await upsertCalendarEvent(identity.sub, {
    id: typeof body.id === "string" ? body.id : undefined,
    title: typeof body.title === "string" ? body.title : undefined,
    start: typeof body.start === "string" ? body.start : undefined,
    end: typeof body.end === "string" ? body.end : undefined,
    location: typeof body.location === "string" ? body.location : undefined,
    calendar: typeof body.calendar === "string" ? body.calendar : undefined,
    description:
      typeof body.description === "string" ? body.description : undefined,
    allDay: typeof body.allDay === "boolean" ? body.allDay : undefined,
  });
  return Response.json(
    { event },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function DELETE(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "missing_id" }, { status: 400 });
  await deleteCalendarEvent(identity.sub, id);
  return new Response(null, { status: 204 });
}
