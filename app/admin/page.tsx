import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "../_components/icons";
import { listAdminVacancies, listOpenVacancies } from "@/lib/vacancies";
import { countStaffUsers } from "@/lib/users";
import { Card, EmptyState, PageHeader, StatCard, StatusPill } from "./_components/ui";

export default function AdminOverviewPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Overview"
        description="A summary of recruitment activity across the University."
        action={
          <Link
            href="/admin/vacancies"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-unn-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-unn-700"
          >
            <Icon name="plus" className="size-4" />
            New vacancy
          </Link>
        }
      />

      <Suspense fallback={<p className="text-sm text-unn-950/55">Loading recruitment summary…</p>}>
        <OverviewSummary />
      </Suspense>
    </div>
  );
}

async function OverviewSummary() {
  const [openVacancies, adminVacancies, staffUsers] = await Promise.all([
    listOpenVacancies(),
    listAdminVacancies(),
    countStaffUsers(),
  ]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="briefcase" label="Open vacancies" value={openVacancies.length} note="Published on the portal" />
        <StatCard icon="user" label="Applicants" value="—" note="Available once submissions are stored" />
        <StatCard
          icon="users"
          label="Staff users"
          value={staffUsers}
          note={staffUsers === 1 ? "Staff account stored" : "Staff accounts stored"}
        />
        <StatCard icon="clock" label="Closing soon" value={0} note="Within the next 7 days" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex items-center justify-between border-b border-unn-950/10 px-5 py-4">
            <h2 className="font-semibold">Recent applications</h2>
            <Link href="/admin/applicants" className="text-sm font-medium text-unn-600 hover:underline">
              View all
            </Link>
          </div>
          <EmptyState
            icon="inbox"
            title="No applications to show"
            detail="Submitted applications will appear here once the portal stores them."
          />
        </Card>

        <Card>
          <div className="border-b border-unn-950/10 px-5 py-4">
            <h2 className="font-semibold">Open vacancies</h2>
          </div>
          <ul className="divide-y divide-unn-950/[0.07]">
            {adminVacancies
              .filter((vacancy) => vacancy.status === "Open")
              .map((vacancy) => (
                <li key={vacancy.slug} className="flex items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{vacancy.title}</p>
                    <p className="truncate font-mono text-xs text-unn-950/50">{vacancy.reference}</p>
                  </div>
                  <StatusPill>Open</StatusPill>
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
