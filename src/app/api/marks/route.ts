import { requireIdentity } from "../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { deleteMark, listMarks, upsertMark } from "@/lib/store";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const marks = await listMarks(identity.sub);
  return Response.json(
    { marks },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json()) as Record<string, unknown>;
  const mark = await upsertMark(identity.sub, {
    id: typeof body.id === "string" ? body.id : undefined,
    subject: typeof body.subject === "string" ? body.subject : undefined,
    assessment:
      typeof body.assessment === "string" ? body.assessment : undefined,
    mark: typeof body.mark === "number" ? body.mark : body.mark === null ? null : undefined,
    maxMark: typeof body.maxMark === "number" ? body.maxMark : undefined,
    targetMark:
      typeof body.targetMark === "number"
        ? body.targetMark
        : body.targetMark === null
          ? null
          : undefined,
    weight:
      typeof body.weight === "number"
        ? body.weight
        : body.weight === null
          ? null
          : undefined,
    term: typeof body.term === "string" ? body.term : undefined,
    notes: typeof body.notes === "string" ? body.notes : undefined,
    assessedOn:
      typeof body.assessedOn === "string" ? body.assessedOn : undefined,
  });
  return Response.json(
    { mark },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function DELETE(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "missing_id" }, { status: 400 });
  }
  await deleteMark(identity.sub, id);
  return new Response(null, { status: 204 });
}
