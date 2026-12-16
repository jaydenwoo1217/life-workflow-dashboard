import { requireIdentity } from "../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { deleteGoal, listGoals, upsertGoal } from "@/lib/store";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const goals = await listGoals(identity.sub);
  return Response.json(
    { goals },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json()) as Record<string, unknown>;
  const goal = await upsertGoal(identity.sub, {
    id: typeof body.id === "string" ? body.id : undefined,
    title: typeof body.title === "string" ? body.title : undefined,
    category: typeof body.category === "string" ? body.category : undefined,
    targetPercent:
      typeof body.targetPercent === "number" ? body.targetPercent : undefined,
    currentPercent:
      typeof body.currentPercent === "number" ? body.currentPercent : undefined,
    notes: typeof body.notes === "string" ? body.notes : undefined,
  });
  return Response.json(
    { goal },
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
  await deleteGoal(identity.sub, id);
  return new Response(null, { status: 204 });
}
