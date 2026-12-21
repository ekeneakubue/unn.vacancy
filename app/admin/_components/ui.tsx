import type { ReactNode } from "react";
import { Icon, type IconName } from "../../_components/icons";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-unn-950/60">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-unn-950/10 bg-white shadow-sm ${className}`}>
      {children}
    </section>
  );
}

export function StatCard({
  icon,
  label,
  value,
  note,
}: {
  icon: IconName;
  label: string;
  value: string | number;
  note: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-unn-950/60">{label}</p>
        <span className="grid size-9 place-items-center rounded-lg bg-unn-600/10 text-unn-600">
          <Icon name={icon} className="size-4.5" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-unn-950/50">{note}</p>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  detail,
}: {
  icon: IconName;
  title: string;
  detail: string;
}) {
  return (
    <div className="px-6 py-14 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-unn-950/5 text-unn-950/40">
        <Icon name={icon} className="size-6" />
      </span>
      <p className="mt-4 font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-unn-950/55">{detail}</p>
    </div>
  );
}

export function StatusPill({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "grey" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        tone === "green" ? "bg-unn-600/10 text-unn-700" : "bg-unn-950/[0.06] text-unn-950/60"
      }`}
    >
      <span className={`size-1.5 rounded-full ${tone === "green" ? "bg-unn-500" : "bg-unn-950/30"}`} />
      {children}
    </span>
  );
}
