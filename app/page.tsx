import Image from "next/image";
import Link from "next/link";
import { Backdrop } from "./_components/backdrop";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";
import { Icon, type IconName } from "./_components/icons";

const trustPoints: { icon: IconName; label: string }[] = [
  { icon: "lock", label: "End-to-end encrypted" },
  { icon: "fingerprint", label: "NIN-verified identity" },
  { icon: "eye", label: "Transparent screening" },
];

const categories: { icon: IconName; title: string; detail: string }[] = [
  {
    icon: "graduation",
    title: "Academic Staff",
    detail: "Lecturers, Professors & Research Fellows",
  },
  {
    icon: "briefcase",
    title: "Senior Non-Teaching Staff",
    detail: "Administrative, Technical & Professional",
  },
  {
    icon: "users",
    title: "Junior Staff",
    detail: "Clerical, Support & Maintenance",
  },
];

const steps = ["Choose a vacancy", "Complete the form", "Upload documents", "Get email updates"];

export default function Home() {
  return (
    <div className="relative isolate flex h-dvh flex-col overflow-hidden bg-unn-950 text-white">
      <Backdrop prominent />

      <SiteHeader />

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 sm:px-8">
        <div className="grid w-full items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] xl:gap-20">
          <section aria-labelledby="hero-title" className="max-w-2xl">
            <div className="flex animate-rise flex-wrap items-center gap-x-4 gap-y-2">
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-unn-300">
                <span className="h-px w-8 bg-unn-400" />
                Staff Recruitment Portal
              </p>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs text-white/75">
                <span className="size-1.5 animate-pulse-dot rounded-full bg-unn-300" />
                Applications open
              </span>
            </div>

            <h1
              id="hero-title"
              className="mt-6 animate-rise font-display text-[2.1rem] font-semibold leading-[1.1] tracking-tight [animation-delay:80ms] sm:text-5xl lg:text-[3.5rem] xl:text-6xl [@media(max-height:640px)]:text-3xl"
            >
              Build your career at <span className="text-unn-300">Nigeria&rsquo;s first indigenous university.</span>
            </h1>

            <p className="mt-6 max-w-xl animate-rise text-base leading-relaxed text-white/70 [animation-delay:160ms] sm:text-lg [@media(max-height:600px)]:hidden">
              Discover vacancies and apply securely in minutes. No account is needed; every update
              on the University of Nigeria&rsquo;s merit-based recruitment process comes to your
              email.
            </p>

            <div className="mt-9 flex animate-rise flex-col gap-3 [animation-delay:240ms] sm:flex-row sm:items-center">
              <Link
                href="/vacancies"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-unn-600 px-8 text-base font-semibold text-white transition-colors hover:bg-unn-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-unn-300"
              >
                Apply Now
                <Icon
                  name="arrowRight"
                  className="size-5 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/help"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/25 px-7 text-base font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Icon name="help" className="size-5 text-unn-300" />
                Contact Support
              </Link>
            </div>

            <ul className="mt-10 flex animate-rise flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-sm text-white/60 [animation-delay:320ms] [@media(max-height:700px)]:hidden">
              {trustPoints.map((point) => (
                <li key={point.label} className="flex items-center gap-2">
                  <Icon name={point.icon} className="size-4 text-unn-300" />
                  {point.label}
                </li>
              ))}
            </ul>
          </section>

          <PortalPreview />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function PortalPreview() {
  return (
    <div className="relative hidden lg:block">
      <Image
        src="/unn-crest-mark.png"
        alt=""
        width={217}
        height={272}
        priority
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(42rem,74dvh)] w-full -translate-x-1/2 -translate-y-1/2 object-contain opacity-25"
      />
      <PortalCard />
    </div>
  );
}

function PortalCard() {
  return (
    <aside
      aria-label="Recruitment portal overview"
      className="animate-rise rounded-2xl border border-white/10 bg-unn-950/80 p-6 shadow-xl shadow-black/30 [animation-delay:200ms] xl:p-7 [@media(max-height:760px)]:hidden"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
            Open categories
          </p>
          <p className="mt-1 font-display text-xl font-semibold">Vacancy categories</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-unn-400/30 px-3 py-1 text-xs font-medium text-unn-200">
          <Icon name="shieldCheck" className="size-3.5" />
          Secure submission
        </span>
      </div>

      <ul className="mt-5 divide-y divide-white/[0.08] border-y border-white/[0.08]">
        {categories.map((category) => (
          <li key={category.title} className="flex items-center gap-4 py-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-unn-600/20 text-unn-300">
              <Icon name={category.icon} className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{category.title}</span>
              <span className="block truncate text-xs text-white/55">{category.detail}</span>
            </span>
            <Icon name="arrowRight" className="size-4 text-white/30" />
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
          How it works
        </p>
        <ol className="mt-4 grid grid-cols-4 gap-2">
          {steps.map((step, index) => (
            <li key={step} className="relative flex flex-col items-center text-center">
              {index < steps.length - 1 && (
                <span className="absolute left-1/2 top-4 h-px w-full bg-white/15" />
              )}
              <span
                className={`relative grid size-8 place-items-center rounded-full text-xs font-semibold ${
                  index === 0
                    ? "bg-unn-600 text-white"
                    : "border border-white/20 bg-unn-900 text-white/70"
                }`}
              >
                {index === 0 ? <Icon name="check" className="size-4" /> : index + 1}
              </span>
              <span className="mt-2 text-[11px] leading-tight text-white/60">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-6 flex items-center gap-2 border-t border-white/[0.08] pt-4 text-xs text-white/50">
        <Icon name="mail" className="size-4 text-unn-300" />
        Every update on your application is sent to your email address.
      </p>
    </aside>
  );
}
