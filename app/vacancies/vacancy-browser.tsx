"use client";

import { useState } from "react";
import Link from "next/link";
import { GuidelineDialog } from "../_components/guideline-dialog";
import { Icon, type IconName } from "../_components/icons";
import type { Vacancy } from "../_data/vacancies";

export function VacancyBrowser({
  vacancies,
  categories,
}: {
  vacancies: Vacancy[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const needle = query.trim().toLowerCase();
  const visible = vacancies.filter(
    (vacancy) =>
      (category === "all" || vacancy.category === category) &&
      (!needle ||
        vacancy.title.toLowerCase().includes(needle) ||
        vacancy.reference.toLowerCase().includes(needle)),
  );

  const filters = [
    { id: "all", label: "All vacancies", count: vacancies.length },
    ...categories.map((label) => ({
      id: label,
      label,
      count: vacancies.filter((vacancy) => vacancy.category === label).length,
    })),
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_1fr] xl:gap-12">
      <aside className="space-y-6">
        <label className="relative block">
          <span className="sr-only">Search vacancies by title or reference</span>
          <Icon
            name="search"
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-white/40"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title or reference"
            className="h-12 w-full rounded-lg border border-white/15 bg-unn-900/60 pl-12 pr-4 text-sm text-white placeholder:text-white/35 transition-colors focus:border-unn-300 focus:outline-none"
          />
        </label>

        <div role="group" aria-label="Filter by staff category">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">Category</p>
          <ul className="mt-3 space-y-1">
            {filters.map((filter) => {
              const selected = category === filter.id;
              return (
                <li key={filter.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCategory(filter.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      selected ? "bg-unn-600 font-medium text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {filter.label}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        selected ? "bg-white/20" : "bg-white/[0.07] text-white/55"
                      }`}
                    >
                      {filter.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      <section aria-live="polite" aria-label="Vacancy results">
        <p className="text-sm text-white/55">
          Showing {visible.length} of {vacancies.length}{" "}
          {vacancies.length === 1 ? "vacancy" : "vacancies"}
        </p>

        {visible.length > 0 ? (
          <ul className="mt-4 space-y-4">
            {visible.map((vacancy) => (
              <li key={vacancy.slug}>
                <VacancyCard vacancy={vacancy} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-white/5 text-white/40">
              <Icon name="briefcase" className="size-6" />
            </span>
            <p className="mt-4 font-medium">
              {vacancies.length === 0 ? "No vacancies are open right now" : "No vacancies match your search"}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-white/55">
              New advertisements are published on this page and on{" "}
              <a
                href="https://www.unn.edu.ng"
                target="_blank"
                rel="noopener noreferrer"
                className="text-unn-200 underline underline-offset-4 hover:text-white"
              >
                www.unn.edu.ng
              </a>
              .
            </p>
            {(query || category !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="mt-5 text-sm font-medium text-unn-200 underline-offset-4 hover:underline"
              >
                Clear search and filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function VacancyCard({ vacancy }: { vacancy: Vacancy }) {
  const meta: { icon: IconName; label: string }[] = [];
  if (vacancy.salary) meta.push({ icon: "briefcase", label: vacancy.salary });
  if (vacancy.tenure) meta.push({ icon: "calendar", label: vacancy.tenure });
  meta.push({ icon: "clock", label: `Closes: ${vacancy.closes}` });

  return (
    <article className="rounded-2xl border border-white/10 bg-unn-900/60 p-6 transition-colors hover:border-unn-400/30 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-unn-400/30 px-2.5 py-0.5 font-medium text-unn-200">
              {vacancy.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-white/55">
              <span className="size-1.5 rounded-full bg-unn-300" />
              Open
            </span>
          </div>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">{vacancy.title}</h2>
          <p className="mt-1 font-mono text-xs text-white/50">{vacancy.reference}</p>
        </div>
      </div>

      <p className="mt-4 leading-relaxed text-white/70">{vacancy.summary}</p>

      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
        {meta.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <Icon name={item.icon} className="size-4 text-unn-300" />
            {item.label}
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-white/[0.08] pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
          Key requirements
        </p>
        <ul className="mt-3 grid gap-2 text-sm text-white/75 sm:grid-cols-2">
          {vacancy.requirements.map((requirement) => (
            <li key={requirement} className="flex gap-2">
              <Icon name="check" className="mt-0.5 size-4 shrink-0 text-unn-300" />
              {requirement}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href={vacancy.applyHref}
          className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-unn-600 px-6 text-sm font-semibold transition-colors hover:bg-unn-500"
        >
          Apply Now
          <Icon name="arrowRight" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <GuidelineDialog
          slug={vacancy.slug}
          title={vacancy.title}
          trigger={(open) => (
            <button
              type="button"
              onClick={open}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/20 px-5 text-sm font-medium transition-colors hover:border-white/40 hover:bg-white/5"
            >
              <Icon name="book" className="size-4 text-unn-300" />
              View guidelines
            </button>
          )}
        />
      </div>
    </article>
  );
}
