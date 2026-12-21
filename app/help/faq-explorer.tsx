"use client";

import { useState } from "react";
import { Icon } from "../_components/icons";

export type FaqCategory = {
  id: string;
  title: string;
  items: { question: string; answer: string }[];
};

export function FaqExplorer({ categories }: { categories: FaqCategory[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("all");

  const needle = query.trim().toLowerCase();
  const visible = categories
    .filter((category) => active === "all" || category.id === active)
    .map((category) => ({
      ...category,
      items: category.items.filter(
        (item) =>
          !needle ||
          item.question.toLowerCase().includes(needle) ||
          item.answer.toLowerCase().includes(needle),
      ),
    }))
    .filter((category) => category.items.length > 0);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-md">
          <span className="sr-only">Search frequently asked questions</span>
          <Icon
            name="search"
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-white/40"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions, e.g. “documents” or “email”"
            className="h-12 w-full rounded-full border border-white/15 bg-white/5 pl-12 pr-5 text-sm text-white placeholder:text-white/40 backdrop-blur transition-colors focus:border-unn-400/60 focus:bg-white/10 focus:outline-none"
          />
        </label>

        <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
          {[{ id: "all", title: "All topics" }, ...categories].map((category) => {
            const selected = active === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActive(category.id)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  selected
                    ? "bg-unn-600 font-semibold text-white"
                    : "border border-white/15 bg-white/5 text-white/70 hover:border-white/30 hover:text-white"
                }`}
              >
                {category.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 space-y-10" aria-live="polite">
        {visible.map((category) => (
          <section key={category.id} id={category.id} aria-labelledby={`${category.id}-title`}>
            <h3
              id={`${category.id}-title`}
              className="text-xs font-medium uppercase tracking-[0.16em] text-unn-300"
            >
              {category.title}
            </h3>
            <div className="mt-4 divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur">
              {category.items.map((item) => (
                <details key={item.question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 text-left font-medium transition-colors hover:bg-white/[0.03] sm:px-6 [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <Icon
                      name="chevronDown"
                      className="size-5 shrink-0 text-white/40 transition-transform group-open:rotate-180 group-open:text-unn-300"
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-white/65 sm:px-6">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}

        {visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center">
            <Icon name="search" className="mx-auto size-8 text-white/30" />
            <p className="mt-4 font-medium">No answers match &ldquo;{query}&rdquo;</p>
            <p className="mt-1 text-sm text-white/55">
              Try another keyword, or{" "}
              <a href="#contact" className="text-unn-300 underline-offset-4 hover:underline">
                contact the Recruitment Unit
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
