import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "../../_components/icons";
import { Card, PageHeader } from "../_components/ui";

export const metadata: Metadata = { title: "Settings" };

const groups: { icon: IconName; title: string; detail: string; href?: string }[] = [
  { icon: "shieldUser", title: "Manage Roles", detail: "Create roles and choose what each role can do.", href: "/admin/settings/roles" },
  { icon: "briefcase", title: "Portal", detail: "Portal name, contact details and application window." },
  { icon: "bell", title: "Notifications", detail: "Email messages sent to applicants and referees.", href: "/admin/settings/notifications" },
  { icon: "upload", title: "Uploads", detail: "Private Cloudflare R2 storage for applicant documents.", href: "/admin/settings/uploads" },
  { icon: "lock", title: "Security", detail: "Password rules, session length and sign-in limits." },
  { icon: "eye", title: "Audit log", detail: "Review sign-ins and changes made by staff." },
];

export default function AdminSettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="All Settings" description="Configure the recruitment portal and staff access." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => {
          const body = (
            <>
              <span className="grid size-11 place-items-center rounded-xl bg-unn-600/10 text-unn-600">
                <Icon name={group.icon} className="size-5" />
              </span>
              <span className="mt-4 flex items-center gap-2 font-semibold">
                {group.title}
                {group.href && <Icon name="arrowRight" className="size-4 text-unn-950/35" />}
              </span>
              <span className="mt-1 block text-sm text-unn-950/60">{group.detail}</span>
            </>
          );
          return group.href ? (
            <Link key={group.title} href={group.href} className="block">
              <Card className="h-full p-5 transition-colors hover:border-unn-600/40">{body}</Card>
            </Link>
          ) : (
            <Card key={group.title} className="p-5">
              {body}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
