"use client";

import { useEffect, useMemo, useState } from "react";
import { Shell, PageAction } from "./shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMarkDate } from "@/lib/format";
import { paceChip, paceLabel, subjectSummary } from "@/lib/progress";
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

  const subjects = useMemo(() => subjectSummary(marks), [marks]);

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
          targetMark: 80,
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

  return (
    <Shell
      title="Exams"
      subtitle="Marks sit apart from goals — scores, targets, and pace per subject."
      action={<PageAction>+ Assessment</PageAction>}
    >
      {loading ? (
        <p className="text-sm text-[var(--ink-soft)]">Loading marks…</p>
      ) : null}
      {error ? (
        <p className="mb-4 rounded-2xl bg-[var(--blush)] px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}

      <div className="orbit-card mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <Input
          className="bg-white"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <Input
          className="bg-white"
          placeholder="Assessment name"
          value={assessment}
          onChange={(e) => setAssessment(e.target.value)}
        />
        <Button
          className="rounded-full bg-[var(--espresso)] text-[#fcfaf2]"
          onClick={addMark}
          disabled={busy || !subject.trim() || !assessment.trim()}
        >
          Add
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {subjects.map(({ subject: subj, list, avg, target, pace }) => (
          <section key={subj} className="orbit-card p-5 animate-rise">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-3xl tracking-tight">{subj}</h2>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  {list.length} assessment{list.length === 1 ? "" : "s"}
                  {target !== null ? ` · target ${target}` : ""}
                </p>
              </div>
              <span className={paceChip(pace)}>{paceLabel(pace)}</span>
            </div>

            <p className="font-display mt-4 text-5xl tracking-tight">
              {avg === null ? "—" : avg}
              <span className="ml-1 text-2xl text-[var(--ink-soft)]">
                {avg === null ? "no score yet" : "/ 100 avg"}
              </span>
            </p>

            <div className="mt-4">
              <p className="section-label mb-2">Assessment trail</p>
              <div className="month-bars h-16">
                {list
                  .slice()
                  .reverse()
                  .map((m) => {
                    const pct =
                      m.mark === null ? null : (m.mark / m.maxMark) * 100;
                    return (
                      <div
                        key={m.id}
                        className="flex h-full flex-1 flex-col justify-end"
                        title={m.assessment}
                      >
                        <div
                          className={`month-bar ${
                            pct === null
                              ? "month-bar-ghost"
                              : pct >= (m.targetMark ?? 0)
                                ? "month-bar-current"
                                : ""
                          }`}
                          style={{
                            height: `${pct === null ? 40 : Math.max(12, pct)}%`,
                          }}
                        />
                      </div>
                    );
                  })}
              </div>
            </div>

            <ul className="mt-5 space-y-4">
              {list.map((mark) => {
                const pct =
                  mark.mark === null
                    ? null
                    : Math.round((mark.mark / mark.maxMark) * 1000) / 10;
                return (
                  <li
                    key={mark.id}
                    className="border-t border-[var(--espresso)]/8 pt-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{mark.assessment}</p>
                        <p className="text-xs text-[var(--ink-soft)]">
                          {[
                            mark.term,
                            formatMarkDate(mark.assessedOn),
                            mark.notes,
                            mark.weight ? `${mark.weight}% weight` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      {pct !== null ? (
                        <span className="font-display text-2xl">{pct}%</span>
                      ) : (
                        <span className="chip chip-sky">Awaiting result</span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Input
                        type="number"
                        className="w-24 bg-white"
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
                      <span className="text-xs text-[var(--ink-soft)]">
                        target
                      </span>
                      <Input
                        type="number"
                        className="w-20 bg-white"
                        placeholder="80"
                        value={mark.targetMark ?? ""}
                        onChange={(e) => {
                          const value =
                            e.target.value === ""
                              ? null
                              : Number(e.target.value);
                          setMarks((prev) =>
                            prev.map((m) =>
                              m.id === mark.id
                                ? { ...m, targetMark: value }
                                : m,
                            ),
                          );
                        }}
                        onBlur={() =>
                          saveMark(mark, { targetMark: mark.targetMark })
                        }
                        disabled={busy}
                      />
                    </div>
                    {pct !== null && mark.targetMark !== null ? (
                      <div className="progress-thin mt-3">
                        <span
                          style={{
                            width: `${Math.min(100, (pct / mark.targetMark) * 100)}%`,
                          }}
                        />
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </Shell>
  );
}
