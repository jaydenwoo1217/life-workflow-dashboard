"use client";

import { useEffect, useState } from "react";
import { Shell } from "./shell";
import { pageInSpace, useSpace } from "@/lib/space";
import type { PageDoc } from "@/lib/types";

export function NotesView() {
  const [pages, setPages] = useState<PageDoc[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saved, setSaved] = useState("Saved");
  const { space } = useSpace();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/pages")
      .then((res) => res.json())
      .then((json: { pages: PageDoc[] }) => {
        if (cancelled) return;
        setPages(json.pages);
        setActiveId((id) => id ?? json.pages[0]?.id ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = pages.filter((p) => pageInSpace(p, space));
  const active =
    visible.find((p) => p.id === activeId) ?? visible[0] ?? null;

  async function save(page: PageDoc) {
    setSaved("Saving");
    await fetch("/api/pages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: page.id, title: page.title, body: page.body }),
    });
    setSaved("Saved");
  }

  async function addPage() {
    const res = await fetch("/api/pages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Untitled",
        body: "",
        subject: space === "academics" ? "General" : null,
      }),
    });
    const json = (await res.json()) as { page: PageDoc };
    setPages((p) => [...p, json.page]);
    setActiveId(json.page.id);
  }

  return (
    <Shell>
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <div className="rounded-xl border border-[var(--border)] bg-white p-2">
          <button
            type="button"
            onClick={addPage}
            className="mb-2 w-full rounded-lg px-2 py-1.5 text-left text-sm text-[#1a73e8] hover:bg-[#f1f3f4]"
          >
            New page
          </button>
          {visible.map((page) => (
            <button
              key={page.id}
              type="button"
              onClick={() => setActiveId(page.id)}
              className={`block w-full truncate rounded-lg px-2 py-1.5 text-left text-sm ${
                page.id === active?.id ? "bg-[#e8f0fe] text-[#1967d2]" : "hover:bg-[#f1f3f4]"
              }`}
            >
              {page.title || "Untitled"}
            </button>
          ))}
        </div>
        {active ? (
          <div className="rounded-xl border border-[var(--border)] bg-white px-6 py-5">
            <p className="mb-2 text-xs text-[var(--muted-foreground)]">{saved}</p>
            <input
              className="doc-title"
              value={active.title}
              onChange={(e) =>
                setPages((prev) =>
                  prev.map((p) =>
                    p.id === active.id ? { ...p, title: e.target.value } : p,
                  ),
                )
              }
              onBlur={() => active && save({ ...active, title: active.title })}
            />
            <textarea
              className="doc-body mt-4"
              value={active.body}
              onChange={(e) =>
                setPages((prev) =>
                  prev.map((p) =>
                    p.id === active.id ? { ...p, body: e.target.value } : p,
                  ),
                )
              }
              onBlur={() => active && save(active)}
              onKeyUp={() => {
                window.clearTimeout((window as unknown as { _p?: number })._p);
                (window as unknown as { _p?: number })._p = window.setTimeout(() => {
                  if (active) save(active);
                }, 600);
              }}
            />
          </div>
        ) : null}
      </div>
    </Shell>
  );
}
