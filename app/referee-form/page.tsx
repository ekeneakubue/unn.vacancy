import type { Metadata } from "next";
import { Backdrop } from "../_components/backdrop";
import { SiteFooter } from "../_components/site-footer";
import { SiteHeader } from "../_components/site-header";
import { RefereeReportForm } from "./referee-report-form";

export const metadata: Metadata = {
  title: "Referee Report | UNN Recruitment Portal",
  description:
    "Submit a confidential referee report for an application to the University of Nigeria, Nsukka.",
  robots: { index: false, follow: false },
};

export default function RefereeFormPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-unn-950 text-white">
      <Backdrop />
      <SiteHeader />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-5 pb-20 sm:px-8">
        <div className="pt-12 sm:pt-16">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-unn-300">
            <span className="h-px w-8 bg-unn-400" />
            Referee Form
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Confidential referee report
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/60">
            Named referees use this form to assess an applicant for a University of Nigeria, Nsukka appointment.
          </p>

          <div className="mt-10">
            <RefereeReportForm />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
