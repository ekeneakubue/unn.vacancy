import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth/staff";
import { Backdrop } from "../_components/backdrop";
import { Crest } from "../_components/crest";
import { Icon, type IconName } from "../_components/icons";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin Sign In | UNN Recruitment Portal",
  description: "Sign in for staff of the Office of the Registrar, University of Nigeria, Nsukka.",
  robots: { index: false, follow: false },
};

const assurances: { icon: IconName; text: string }[] = [
  { icon: "lock", text: "Access is limited to authorised staff of the Office of the Registrar." },
  { icon: "eye", text: "Sign in only on a trusted device, and sign out when you finish." },
  { icon: "shieldCheck", text: "Always check that the address bar shows the official UNN portal." },
];

async function RedirectSignedInStaff() {
  if (await getCurrentStaff()) redirect("/admin");
  return null;
}

export default function AdminLoginPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-unn-950 text-white">
      <Suspense fallback={null}>
        <RedirectSignedInStaff />
      </Suspense>
      <Backdrop />

      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_26rem] lg:gap-20">
        <section aria-labelledby="admin-title" className="hidden lg:block">
          <div className="flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-xl bg-white p-1.5">
              <Crest priority className="h-full w-auto" />
            </span>
            <div>
              <p className="font-semibold">University of Nigeria, Nsukka</p>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-unn-300">
                Office of the Registrar
              </p>
            </div>
          </div>

          <h1
            id="admin-title"
            className="mt-10 font-display text-5xl font-semibold leading-[1.08] tracking-tight"
          >
            Recruitment <span className="text-unn-300">administration</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/65">
            Manage vacancies, review applications and send candidate updates from one secure
            workspace.
          </p>

          <ul className="mt-10 space-y-4">
            {assurances.map((item) => (
              <li key={item.text} className="flex items-start gap-3 text-sm text-white/70">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-unn-600/20 text-unn-300">
                  <Icon name={item.icon} className="size-4" />
                </span>
                <span className="pt-1.5">{item.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="login-title"
          className="mx-auto w-full max-w-md rounded-2xl border border-unn-900/10 bg-white p-6 text-unn-950 shadow-2xl shadow-black/40 sm:p-8"
        >
          <div className="flex items-center gap-3 lg:hidden">
            <span className="grid size-12 place-items-center rounded-lg bg-unn-600/10 p-1">
              <Crest priority className="h-full w-auto" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">University of Nigeria, Nsukka</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-unn-600">
                Office of the Registrar
              </p>
            </div>
          </div>

          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-unn-600/25 bg-unn-600/[0.06] px-3 py-1 text-xs font-medium text-unn-700 lg:mt-0">
            <Icon name="lock" className="size-3.5" />
            Staff only
          </span>
          <h2 id="login-title" className="mt-4 font-display text-2xl font-semibold tracking-tight">
            Sign in to admin
          </h2>
          <p className="mt-1.5 text-sm text-unn-950/60">
            Use your official UNN staff email address.
          </p>

          <LoginForm />

          <p className="mt-6 flex items-start gap-2 border-t border-unn-950/10 pt-5 text-xs leading-relaxed text-unn-950/55">
            <Icon name="shieldCheck" className="mt-0.5 size-4 shrink-0 text-unn-600" />
            Unauthorised access is prohibited and monitored. If you are an applicant, you do not need
            to sign in.
          </p>
        </section>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pb-6 text-xs text-white/45 sm:px-8">
        <p>&copy; 2026 Office of the Registrar, University of Nigeria</p>
        <Link href="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
          <Icon name="arrowLeft" className="size-3.5" />
          Back to recruitment portal
        </Link>
      </footer>
    </div>
  );
}
