import { requireIdentity } from "../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { deleteBot, listBots, upsertBot } from "@/lib/store";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const bots = await listBots(identity.sub);
  return Response.json(
    { bots },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json()) as Record<string, unknown>;
  const bot = await upsertBot(identity.sub, {
    id: typeof body.id === "string" ? body.id : undefined,
    name: typeof body.name === "string" ? body.name : undefined,
    role: typeof body.role === "string" ? body.role : undefined,
    url: typeof body.url === "string" ? body.url : undefined,
    status: typeof body.status === "string" ? body.status : undefined,
    notes: typeof body.notes === "string" ? body.notes : undefined,
  });
  return Response.json(
    { bot },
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
  await deleteBot(identity.sub, id);
  return new Response(null, { status: 204 });
}
