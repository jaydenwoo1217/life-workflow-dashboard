"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Shell } from "./shell";
import { subjectSummary } from "@/lib/progress";
import { useSpace } from "@/lib/space";
import type { ExamMark, PageDoc } from "@/lib/types";

const ORDER = [
  "English Advanced",
  "English Extension 1",
  "Mathematics Advanced",
  "Mathematics Extension 1",
  "Mathematics Extension 2",
  "Physics",
  "Legal Studies",
];

export function ExamsView() {
  const [marks, setMarks] = useState<ExamMark[]>([]);
  const [pages, setPages] = useState<PageDoc[]>([]);
  const [subject, setSubject] = useState(ORDER[0]!);
  const { space } = useSpace();
  const router = useRouter();

  useEffect(() => {
    if (space === "personal") router.replace("/");
  }, [space, router]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/marks").then((r) => r.json()),
      fetch("/api/pages").then((r) => r.json()),
    ]).then(([m, p]) => {
      if (cancelled) return;
      setMarks(m.marks ?? []);
      setPages(p.pages ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const subjects = useMemo(() => {
    const summary = subjectSummary(marks);
    return ORDER.map(
      (name) =>
        summary.find((s) => s.subject === name) ?? {
          subject: name,
          list: [],
          latest: null,
          avg: null,
          target: null,
          pace: "awaiting",
        },
    );
  }, [marks]);

  const current = subjects.find((s) => s.subject === subject) ?? subjects[0]!;
  const page =
    pages.find((p) => p.subject === subject) ??
    pages.find((p) => p.title.toLowerCase().includes(subject.split(" ")[0]!.toLowerCase())) ??
    null;

  async function saveMark(mark: ExamMark, value: number | null) {
    setMarks((prev) => prev.map((m) => (m.id === mark.id ? { ...m, mark: value } : m)));
    await fetch("/api/marks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: mark.id, mark: value }),
    });
  }

  async function savePage(next: PageDoc) {
    setPages((prev) => prev.map((p) => (p.id === next.id ? next : p)));
    await fetch("/api/pages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: next.id, title: next.title, body: next.body }),
    });
  }

  if (space === "personal") {
    return (
      <Shell>
        <p className="text-sm text-[var(--muted-foreground)]">
          Subjects live in Academics.
        </p>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <div className="space-y-1">
          {subjects.map((s) => (
            <button
              key={s.subject}
              type="button"
              onClick={() => setSubject(s.subject)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                s.subject === subject ? "bg-[#e8f0fe] text-[#1967d2]" : "hover:bg-white"
              }`}
            >
              <span>{s.subject}</span>
              <span className="text-xs text-[var(--muted-foreground)]">
                {s.avg === null ? "—" : `${s.avg}`}
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-white p-5">
          <h2 className="text-2xl font-medium">{current.subject}</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {current.avg === null ? "No mark yet" : `Average ${current.avg}`}
            {current.target !== null ? ` · target ${current.target}` : ""}
          </p>

          <ul className="mt-4 divide-y divide-[var(--border)]">
            {current.list.map((mark) => (
              <li key={mark.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{mark.assessment}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {mark.assessedOn?.slice(0, 10)}
                  </p>
                </div>
                <input
                  type="number"
                  className="w-16 rounded border border-[var(--border)] px-2 py-1 text-sm"
                  value={mark.mark ?? ""}
                  placeholder="—"
                  onChange={(e) => {
                    const value = e.target.value === "" ? null : Number(e.target.value);
                    setMarks((prev) =>
                      prev.map((m) => (m.id === mark.id ? { ...m, mark: value } : m)),
                    );
                  }}
                  onBlur={(e) =>
                    saveMark(
                      mark,
                      e.target.value === "" ? null : Number(e.target.value),
                    )
                  }
                />
                <span className="text-sm text-[var(--muted-foreground)]">/ {mark.maxMark}</span>
              </li>
            ))}
          </ul>

          {page ? (
            <div className="mt-6">
              <p className="mb-2 text-xs text-[var(--muted-foreground)]">Notes</p>
              <textarea
                className="doc-body min-h-48 rounded-lg bg-[#f8f9fa] p-3"
                value={page.body}
                onChange={(e) =>
                  setPages((prev) =>
                    prev.map((p) =>
                      p.id === page.id ? { ...p, body: e.target.value } : p,
                    ),
                  )
                }
                onBlur={() => page && savePage(page)}
              onKeyUp={() => {
                window.clearTimeout((window as unknown as { _n?: number })._n);
                (window as unknown as { _n?: number })._n = window.setTimeout(() => {
                  if (page) savePage(page);
                }, 600);
              }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </Shell>
  );
}
