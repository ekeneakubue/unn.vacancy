import type { Metadata } from "next";
import { Icon } from "../../_components/icons";
import { Card, EmptyState, PageHeader } from "../_components/ui";

export const metadata: Metadata = { title: "Applicants" };

const stages = ["All", "Submitted", "Screening", "Shortlisted", "Unsuccessful"];

export default function AdminApplicantsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Applicants"
        description="Review submitted applications and update each candidate's stage."
        action={
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
          >
            <Icon name="download" className="size-4 text-unn-600" />
            Export
          </button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-unn-950/10 px-5 py-4">
          <div role="group" aria-label="Filter by stage" className="flex flex-wrap gap-1.5">
            {stages.map((stage, index) => (
              <span
                key={stage}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  index === 0 ? "bg-unn-600 text-white" : "bg-unn-950/[0.05] text-unn-950/65"
                }`}
              >
                {stage}
              </span>
            ))}
          </div>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">Search applicants</span>
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-unn-950/35"
            />
            <input
              type="search"
              placeholder="Name or reference"
              className="h-10 w-full rounded-lg border border-unn-950/15 pl-9 pr-3 text-sm placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none"
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-unn-950/10 text-xs uppercase tracking-wider text-unn-950/45">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Applicant</th>
                <th scope="col" className="px-5 py-3 font-semibold">Reference</th>
                <th scope="col" className="px-5 py-3 font-semibold">Position</th>
                <th scope="col" className="px-5 py-3 font-semibold">Submitted</th>
                <th scope="col" className="px-5 py-3 font-semibold">Stage</th>
              </tr>
            </thead>
          </table>
        </div>
        <EmptyState
          icon="user"
          title="No applicants yet"
          detail="Applications submitted through the portal will be listed here for review."
        />
      </Card>
    </div>
  );
}
