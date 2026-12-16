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
    <Shell
      title="Exams"
      subtitle="Separate from goals — scores for each assessment"
    >
      <Section title="Marks board" chip="Assessment">
        {loading ? (
          <p className="text-sm text-[var(--ink-soft)]">Loading marks…</p>
        ) : null}
        {error ? (
          <p className="mb-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        <div className="mb-8 grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:grid-cols-[1fr_1fr_auto]">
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
            className="pink-cta border-0"
            onClick={addMark}
            disabled={busy || !subject.trim() || !assessment.trim()}
          >
            Add
          </Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {bySubject.map(([subj, list]) => (
            <div
              key={subj}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <h3 className="text-xl font-semibold text-white">{subj}</h3>
              <ul className="mt-4 space-y-4">
                {list.map((mark) => {
                  const pct =
                    mark.mark === null
                      ? null
                      : Math.round((mark.mark / mark.maxMark) * 1000) / 10;
                  return (
                    <li
                      key={mark.id}
                      className="border-b border-white/10 pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-white">
                            {mark.assessment}
                          </p>
                          <p className="text-xs text-[var(--ink-soft)]">
                            {[
                              mark.term,
                              formatMarkDate(mark.assessedOn),
                              mark.notes,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="text-xs text-[var(--ink-soft)] hover:text-red-300"
                          onClick={() => removeMark(mark.id)}
                          disabled={busy}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Input
                          type="number"
                          className="w-24 border-white/15 bg-white/5"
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
                          onBlur={() => saveMark(mark, { mark: mark.mark })}
                          disabled={busy}
                        />
                        <span className="text-sm text-[var(--ink-soft)]">
                          / {mark.maxMark}
                        </span>
                        {pct !== null ? (
                          <span className="led-number text-lg">{pct}%</span>
                        ) : (
                          <span className="text-xs text-[var(--ink-soft)]">
                            Awaiting result
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {!loading && marks.length === 0 ? (
            <p className="text-sm text-[var(--ink-soft)]">No assessments yet.</p>
          ) : null}
        </div>
      </Section>
    </Shell>
  );
}
