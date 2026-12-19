"use client";

import { useEffect, useState } from "react";
import { Shell, PageAction } from "./shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { GrokBot } from "@/lib/types";

export function BotsView() {
  const [bots, setBots] = useState<GrokBot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch("/api/bots");
    if (!res.ok) throw new Error("Could not load bots.");
    const json = (await res.json()) as { bots: GrokBot[] };
    setBots(json.bots);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bots")
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load bots.");
        return (await res.json()) as { bots: GrokBot[] };
      })
      .then((json) => {
        if (!cancelled) setBots(json.bots);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function addBot() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/bots", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim(),
          url: url.trim(),
          status: url.trim() ? "active" : "planned",
        }),
      });
      if (!res.ok) throw new Error("Could not add bot.");
      setName("");
      setRole("");
      setUrl("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function saveBot(bot: GrokBot, patch: Partial<GrokBot>) {
    setBusy(true);
    try {
      const res = await fetch("/api/bots", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: bot.id, ...patch }),
      });
      if (!res.ok) throw new Error("Could not update bot.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell
      title="Coaches"
      subtitle="Grok bots that own a slice of your week."
      action={<PageAction>+ Coach</PageAction>}
    >
      {loading ? (
        <p className="text-sm text-[var(--ink-soft)]">Loading…</p>
      ) : null}
      {error ? (
        <p className="mb-4 rounded-2xl bg-[var(--blush)] px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}

      <div className="orbit-card mb-6 space-y-3 p-4">
        <p className="section-label">Register a coach</p>
        <Input className="bg-white" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input className="bg-white" placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} />
        <Input className="bg-white" placeholder="Agent URL" value={url} onChange={(e) => setUrl(e.target.value)} />
        <Button
          className="rounded-full bg-[var(--espresso)] text-[#fcfaf2]"
          onClick={addBot}
          disabled={busy || !name.trim()}
        >
          Add coach
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {bots.map((bot) => (
          <article key={bot.id} className="orbit-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-2xl">{bot.name}</h3>
                  <p className="text-sm text-[var(--ink-soft)]">{bot.role}</p>
                </div>
                <span className="chip chip-outline capitalize">{bot.status}</span>
              </div>
              {bot.url ? (
                <a
                  href={bot.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-sm underline-offset-2 hover:underline"
                >
                  Open agent →
                </a>
              ) : null}
              <Input
                className="mt-3 bg-white"
                value={bot.url}
                placeholder="Agent URL"
                onChange={(e) =>
                  setBots((prev) =>
                    prev.map((b) =>
                      b.id === bot.id ? { ...b, url: e.target.value } : b,
                    ),
                  )
                }
                onBlur={() =>
                  saveBot(bot, {
                    url: bot.url,
                    status: bot.url ? "active" : bot.status,
                  })
                }
              />
              <Textarea
                className="mt-2 bg-white"
                rows={2}
                value={bot.notes}
                onChange={(e) =>
                  setBots((prev) =>
                    prev.map((b) =>
                      b.id === bot.id ? { ...b, notes: e.target.value } : b,
                    ),
                  )
                }
                onBlur={() => saveBot(bot, { notes: bot.notes })}
              />
          </article>
        ))}
      </div>
    </Shell>
  );
}
