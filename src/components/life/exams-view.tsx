"use client";

import { useEffect, useMemo, useState } from "react";
import { Shell } from "./shell";
import { Section } from "./section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMarkDate } from "@/lib/format";
import type { ExamMark } from "@/lib/types";

export function ExamsView() {
  const [marks, setMarks] = useState<ExamMark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [assessment, setAssessment] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch("/api/marks");
    if (!res.ok) throw new Error("Could not load exam marks.");
    const json = (await res.json()) as { marks: ExamMark[] };
    setMarks(json.marks);
  }

  useEffect(() => {
    refresh()
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  const bySubject = useMemo(() => {
    const map = new Map<string, ExamMark[]>();
    for (const mark of marks) {
      const list = map.get(mark.subject) ?? [];
      list.push(mark);
      map.set(mark.subject, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [marks]);

  async function addMark() {
    if (!subject.trim() || !assessment.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/marks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          assessment: assessment.trim(),
          mark: null,
          maxMark: 100,
        }),
      });
      if (!res.ok) throw new Error("Could not add assessment.");
      setSubject("");
      setAssessment("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function saveMark(mark: ExamMark, patch: Partial<ExamMark>) {
    setBusy(true);
    try {
      const res = await fetch("/api/marks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: mark.id, ...patch }),
      });
      if (!res.ok) throw new Error("Could not save mark.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function removeMark(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/marks?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete.");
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
        title="Exams & marks"
        subtitle="Separate from goals — scores for each assessment"
      >
        {loading ? (
          <p className="text-sm text-[var(--ink-soft)]">Loading marks…</p>
        ) : null}
        {error ? (
          <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        <div className="mb-10 grid gap-3 rounded-2xl border border-black/8 bg-white/50 p-4 sm:grid-cols-[1fr_1fr_auto]">
          <Input
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <Input
            placeholder="Assessment name"
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
          />
          <Button
            onClick={addMark}
            disabled={busy || !subject.trim() || !assessment.trim()}
          >
            Add
          </Button>
        </div>

        <div className="space-y-10">
          {bySubject.map(([subj, list]) => (
            <div key={subj}>
              <h3 className="font-display text-2xl text-[var(--ink)]">{subj}</h3>
              <ul className="mt-4 space-y-4">
                {list.map((mark) => {
                  const pct =
                    mark.mark === null
                      ? null
                      : Math.round((mark.mark / mark.maxMark) * 1000) / 10;
                  return (
                    <li
                      key={mark.id}
                      className="grid gap-3 border-b border-black/6 pb-4 sm:grid-cols-[1fr_auto] sm:items-end"
                    >
                      <div>
                        <p className="font-medium text-[var(--ink)]">
                          {mark.assessment}
                        </p>
                        <p className="text-xs text-[var(--ink-soft)]">
                          {[mark.term, formatMarkDate(mark.assessedOn), mark.notes]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Input
                            type="number"
                            className="w-24"
                            placeholder="Mark"
                            value={mark.mark ?? ""}
                            onChange={(e) => {
                              const value =
                                e.target.value === ""
                                  ? null
                                  : Number(e.target.value);
                              setMarks((prev) =>
                                prev.map((m) =>
                                  m.id === mark.id ? { ...m, mark: value } : m,
                                ),
                              );
                            }}
                            onBlur={() =>
                              saveMark(mark, { mark: mark.mark })
                            }
                            disabled={busy}
                          />
                          <span className="text-sm text-[var(--ink-soft)]">
                            / {mark.maxMark}
                          </span>
                          {pct !== null ? (
                            <span className="rounded-full bg-[var(--moss-soft)] px-2.5 py-0.5 text-xs tabular-nums text-[var(--moss)]">
                              {pct}%
                            </span>
                          ) : (
                            <span className="text-xs text-[var(--ink-soft)]">
                              Awaiting result
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="justify-self-start text-xs text-[var(--ink-soft)] hover:text-red-700 sm:justify-self-end"
                        onClick={() => removeMark(mark.id)}
                        disabled={busy}
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {!loading && marks.length === 0 ? (
            <p className="text-sm text-[var(--ink-soft)]">
              No assessments yet.
            </p>
          ) : null}
        </div>
      </Section>
    </Shell>
  );
}
