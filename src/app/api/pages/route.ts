import { requireIdentity } from "../../../../cursor/identity";
import { assertSameOriginMutation } from "@/lib/csrf";
import { listPages, upsertPage } from "@/lib/store";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const pages = await listPages(identity.sub);
  return Response.json(
    { pages },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json()) as Record<string, unknown>;
  const page = await upsertPage(identity.sub, {
    id: typeof body.id === "string" ? body.id : undefined,
    title: typeof body.title === "string" ? body.title : undefined,
    body: typeof body.body === "string" ? body.body : undefined,
    subject:
      typeof body.subject === "string"
        ? body.subject
        : body.subject === null
          ? null
          : undefined,
  });
  return Response.json(
    { page },
    { headers: { "cache-control": "private, no-store" } },
  );
}
