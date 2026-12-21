"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Crest } from "../../_components/crest";
import { Icon, type IconName } from "../../_components/icons";

const mainNav: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Overview", icon: "dashboard" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/vacancies", label: "Vacancies", icon: "briefcase" },
  { href: "/admin/applicants", label: "Applicants", icon: "user" },
];

const settingsNav: { href: string; label: string; icon: IconName; detail: string }[] = [
  { href: "/admin/settings/roles", label: "Manage Roles", icon: "shieldUser", detail: "Roles and permissions for staff accounts" },
  { href: "/admin/settings/notifications", label: "Notifications", icon: "bell", detail: "Email messages sent to applicants and referees" },
];

export function AdminShell({
  children,
  staff,
}: {
  children: ReactNode;
  staff: { name: string; role: string; initials: string };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSettingsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsOpen]);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  const settingsActive = pathname.startsWith("/admin/settings");

  // Close the drawers when any link inside them is followed.
  const closeOnLink = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a")) {
      setMobileOpen(false);
      setSettingsOpen(false);
    }
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-unn-950 text-white" onClick={closeOnLink}>
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-white p-1">
          <Crest className="h-full w-auto" />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold">UNN Recruitment</p>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-unn-300">
            Admin Dashboard
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="ml-auto grid size-9 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <Icon name="close" className="size-5" />
        </button>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
          Main
        </p>
        {mainNav.map((item) => (
          <NavLink key={item.href} {...item} active={isActive(item.href)} />
        ))}

        <p className="px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
          System
        </p>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-expanded={settingsOpen}
          aria-controls="settings-flyout"
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
            settingsActive || settingsOpen
              ? "bg-unn-600 font-medium text-white"
              : "text-white/70 hover:bg-white/[0.06] hover:text-white"
          }`}
        >
          <Icon name="settings" className="size-4.5" />
          <span className="flex-1 text-left">All Settings</span>
          <Icon name="chevronRight" className="size-4 text-white/50" />
        </button>
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/admin/profile"
          aria-current={isActive("/admin/profile") ? "page" : undefined}
          className={`flex items-center gap-3 rounded-lg px-2 py-2 transition-colors ${
            isActive("/admin/profile") ? "bg-white/10" : "hover:bg-white/[0.06]"
          }`}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-unn-600 text-xs font-semibold">
            {staff.initials}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-medium">{staff.name}</span>
            <span className="block truncate text-xs text-white/50">{staff.role}</span>
          </span>
          <Icon name="chevronRight" className="size-4 text-white/40" />
        </Link>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-60"
        >
          <Icon name="logout" className="size-4.5" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#f4f6f4] text-unn-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-unn-950/60"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-unn-950/10 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="grid size-10 place-items-center rounded-lg text-unn-950/70 hover:bg-unn-950/5 lg:hidden"
          >
            <Icon name="menu" className="size-5" />
          </button>
          <p className="text-sm font-medium text-unn-950/60">Office of the Registrar</p>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-2 rounded-lg border border-unn-950/15 px-3 py-2 text-sm font-medium text-unn-950/75 transition-colors hover:bg-unn-950/5 sm:inline-flex"
            >
              View portal
              <Icon name="arrowRight" className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              className="grid size-10 place-items-center rounded-lg text-unn-950/70 hover:bg-unn-950/5"
            >
              <Icon name="settings" className="size-5" />
            </button>
            <Link
              href="/admin/profile"
              aria-label="Profile"
              className="grid size-9 place-items-center rounded-full bg-unn-600 text-xs font-semibold text-white"
            >
              {staff.initials}
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>

      <div
        className={`fixed inset-0 z-50 transition ${settingsOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!settingsOpen}
      >
        <button
          type="button"
          tabIndex={settingsOpen ? 0 : -1}
          aria-label="Close settings"
          onClick={() => setSettingsOpen(false)}
          className={`absolute inset-0 bg-unn-950/40 transition-opacity ${settingsOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          id="settings-flyout"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-flyout-title"
          onClick={closeOnLink}
          className={`absolute inset-y-0 right-0 flex w-80 max-w-[90vw] flex-col bg-white shadow-2xl transition-transform duration-300 ${
            settingsOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-unn-950/10 px-5 py-4">
            <div>
              <h2 id="settings-flyout-title" className="font-display text-lg font-semibold">
                Settings
              </h2>
              <p className="text-xs text-unn-950/55">Configure the recruitment portal</p>
            </div>
            <button
              type="button"
              tabIndex={settingsOpen ? 0 : -1}
              onClick={() => setSettingsOpen(false)}
              aria-label="Close settings"
              className="grid size-9 place-items-center rounded-lg text-unn-950/60 hover:bg-unn-950/5 hover:text-unn-950"
            >
              <Icon name="close" className="size-5" />
            </button>
          </div>
          <nav aria-label="Settings" className="flex-1 space-y-2 overflow-y-auto p-4">
            {settingsNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={settingsOpen ? 0 : -1}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  pathname === item.href
                    ? "border-unn-600/30 bg-unn-600/[0.06]"
                    : "border-unn-950/10 hover:border-unn-600/30 hover:bg-unn-950/[0.02]"
                }`}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-unn-600/10 text-unn-600">
                  <Icon name={item.icon} className="size-4.5" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span className="block text-xs text-unn-950/55">{item.detail}</span>
                </span>
                <Icon name="chevronRight" className="mt-2 size-4 text-unn-950/35" />
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}

function NavLink({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: IconName;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
        active ? "bg-unn-600 font-medium text-white" : "text-white/70 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      <Icon name={icon} className="size-4.5" />
      {label}
    </Link>
  );
}
