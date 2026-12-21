import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Backdrop } from "../_components/backdrop";
import { Icon } from "../_components/icons";
import { SiteFooter } from "../_components/site-footer";
import { SiteHeader } from "../_components/site-header";
import { categoriesFromVacancies, listOpenVacancies } from "@/lib/vacancies";
import { VacancyBrowser } from "./vacancy-browser";

export const metadata: Metadata = {
  title: "Vacancies | UNN Recruitment Portal",
  description:
    "Current staff vacancies at the University of Nigeria, Nsukka, published by the Office of the Registrar.",
};

const beforeYouApply = [
  "Read the guidelines for the vacancy carefully before you start.",
  "Have your documents scanned and ready; applications are completed in one sitting.",
  "Applying is free. UNN never charges applicants any fee.",
];

export default function VacanciesPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-unn-950 text-white">
      <Backdrop />
      <SiteHeader current="/vacancies" />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-5 pb-20 sm:px-8">
        <section aria-labelledby="vacancies-title" className="flex flex-wrap items-end justify-between gap-6 pt-14 sm:pt-20">
          <div className="max-w-2xl">
            <p className="flex animate-rise items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-unn-300">
              <span className="h-px w-8 bg-unn-400" />
              Careers at UNN
            </p>
            <h1
              id="vacancies-title"
              className="mt-4 animate-rise font-display text-4xl font-semibold tracking-tight [animation-delay:80ms] sm:text-5xl"
            >
              Current vacancies
            </h1>
            <p className="mt-4 animate-rise leading-relaxed text-white/70 [animation-delay:160ms] sm:text-lg">
              Staff positions currently open at the University of Nigeria, Nsukka. Select a vacancy to
              read its full requirements or start your application.
            </p>
          </div>
          <Suspense fallback={<p className="text-sm text-white/60">Loading vacancies…</p>}>
            <OpenVacancyCount />
          </Suspense>
        </section>

        <div className="mt-12">
          <Suspense fallback={<p className="text-sm text-white/60">Loading vacancies…</p>}>
            <OpenVacancyList />
          </Suspense>
        </div>

        <section
          aria-labelledby="before-title"
          className="mt-16 grid gap-8 rounded-2xl border border-white/10 bg-unn-900/60 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center"
        >
          <div>
            <h2 id="before-title" className="font-display text-2xl font-semibold">
              Before you apply
            </h2>
            <ul className="mt-4 space-y-3">
              {beforeYouApply.map((tip) => (
                <li key={tip} className="flex gap-3 text-sm leading-relaxed text-white/75">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-unn-300" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/help"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/20 px-5 text-sm font-medium transition-colors hover:border-white/40 hover:bg-white/5"
            >
              <Icon name="help" className="size-4 text-unn-300" />
              Help &amp; Support
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

async function OpenVacancyCount() {
  const vacancies = await listOpenVacancies();
  return (
    <p className="animate-rise rounded-lg border border-white/10 bg-unn-900/60 px-5 py-3 text-sm [animation-delay:240ms]">
      <span className="font-display text-2xl font-semibold text-unn-200">{vacancies.length}</span>{" "}
      <span className="text-white/60">{vacancies.length === 1 ? "vacancy open" : "vacancies open"}</span>
    </p>
  );
}

async function OpenVacancyList() {
  const vacancies = await listOpenVacancies();
  return <VacancyBrowser vacancies={vacancies} categories={categoriesFromVacancies(vacancies)} />;
}
