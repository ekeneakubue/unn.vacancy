import type { Metadata } from "next";
import { Backdrop } from "../_components/backdrop";
import { GuidelineButton } from "../_components/guideline-dialog";
import { Icon } from "../_components/icons";
import { SiteFooter } from "../_components/site-footer";
import { SiteHeader } from "../_components/site-header";
import { ApplicationForm } from "./application-form";

export const metadata: Metadata = {
  title: "Apply: University Librarian | UNN Recruitment Portal",
  description:
    "Apply online for the position of University Librarian (UNP/SSR.37/4/LIB) at the University of Nigeria, Nsukka.",
};

export default function ApplyPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-unn-950 text-white">
      <Backdrop />
      <SiteHeader />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-5 pb-20 sm:px-8">
        <div className="pt-12 sm:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-unn-300">
                <span className="h-px w-8 bg-unn-400" />
                Application Form
              </p>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                University Librarian
              </h1>
              <p className="mt-2 font-mono text-sm text-white/55">UNP/SSR.37/4/LIB</p>
            </div>
            <GuidelineButton
              slug="university-librarian"
              title="University Librarian"
              className="inline-flex items-center gap-2 text-sm font-medium text-unn-200 underline-offset-4 hover:underline"
            >
              <Icon name="book" className="size-4" />
              Read the Application Guidelines
            </GuidelineButton>
          </div>

          <div className="mt-10">
            <ApplicationForm />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
