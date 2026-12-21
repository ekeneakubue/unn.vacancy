import Link from "next/link";
import { Crest } from "./crest";
import { Icon } from "./icons";

const navLinks = [
  { href: "/vacancies", label: "Vacancies" },
  { href: "/help", label: "Help" },
];

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 pt-5 sm:px-8 lg:pt-7">
      <Link href="/" className="flex items-center gap-3" aria-label="UNN Recruitment Portal home">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white p-1 shadow-sm sm:size-14">
          <Crest priority className="h-full w-auto" />
        </span>
        <span className="leading-tight">
          <span className="block text-[13px] font-semibold tracking-tight sm:text-base">
            University of Nigeria, Nsukka
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-unn-300 sm:text-xs sm:tracking-[0.16em]">
            Office of the Registrar
          </span>
        </span>
      </Link>

      <nav aria-label="Primary" className="flex items-center gap-1">
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = link.href === current;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-sm transition-colors hover:bg-white/5 hover:text-white ${
                    active ? "bg-white/10 text-white" : "text-white/75"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href="/help"
          aria-label="Help"
          className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 text-unn-300 transition-colors hover:border-unn-400/60 md:hidden"
        >
          <Icon name="help" className="size-5" />
        </Link>
      </nav>
    </header>
  );
}
