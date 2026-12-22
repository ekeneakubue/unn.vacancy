import type { Metadata } from "next";
import { Suspense } from "react";
import { listApplicants } from "@/lib/applicants";
import { Card, PageHeader } from "../_components/ui";
import { ApplicantTable } from "./applicant-table";

export const metadata: Metadata = { title: "Applicants" };

export default function AdminApplicantsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Applicants"
        description="Review submitted applications, documents and referee reports, or delete an application."
      />

      <Suspense fallback={<Card className="px-5 py-10 text-sm text-unn-950/55">Loading applicants…</Card>}>
        <ApplicantList />
      </Suspense>
    </div>
  );
}

async function ApplicantList() {
  const applicants = await listApplicants();
  return <ApplicantTable applicants={applicants} />;
}
