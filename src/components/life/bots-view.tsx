"use client";

import { useEffect, useState } from "react";
import { Shell } from "./shell";
import { Section } from "./section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
    refresh()
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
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

  async function removeBot(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/bots?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete bot.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <Section
        title="Grok bots"
        subtitle="Your agents for study, planning, and life ops"
      >
        {loading ? (
          <p className="text-sm text-[var(--ink-soft)]">Loading bots…</p>
        ) : null}
        {error ? (
          <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        <div className="mb-8 space-y-3 rounded-2xl border border-black/8 bg-white/50 p-4">
          <p className="text-sm font-medium text-[var(--ink)]">Register a bot</p>
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Role — what it owns in your workflow"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <Input
            placeholder="Cursor agent URL (optional)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <Button onClick={addBot} disabled={busy || !name.trim()}>
            Add bot
          </Button>
        </div>

        <ul className="space-y-6">
          {bots.map((bot) => (
            <li
              key={bot.id}
              className="border-b border-black/6 pb-6 last:border-0"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl text-[var(--ink)]">
                      {bot.name}
                    </h3>
                    <Badge variant="secondary" className="capitalize">
                      {bot.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-[var(--ink-soft)]">
                    {bot.role || "No role set"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {bot.url ? (
                    <a
                      href={bot.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-[var(--moss)] underline-offset-2 hover:underline"
                    >
                      Open agent
                    </a>
                  ) : null}
                  <button
                    type="button"
                    className="text-xs text-[var(--ink-soft)] hover:text-red-700"
                    onClick={() => removeBot(bot.id)}
                    disabled={busy}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Input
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
                <select
                  className="h-9 rounded-lg border border-black/10 bg-transparent px-3 text-sm"
                  value={bot.status}
                  onChange={(e) =>
                    saveBot(bot, { status: e.target.value })
                  }
                  disabled={busy}
                >
                  <option value="active">active</option>
                  <option value="idle">idle</option>
                  <option value="planned">planned</option>
                </select>
              </div>
              <Textarea
                className="mt-3"
                value={bot.notes}
                rows={2}
                onChange={(e) =>
                  setBots((prev) =>
                    prev.map((b) =>
                      b.id === bot.id ? { ...b, notes: e.target.value } : b,
                    ),
                  )
                }
                onBlur={() => saveBot(bot, { notes: bot.notes })}
              />
            </li>
          ))}
        </ul>
      </Section>
    </Shell>
  );
}
