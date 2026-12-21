import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, PageHeader, StatusPill } from "../_components/ui";
import { listAdminVacancies } from "@/lib/vacancies";
import {
  AddVacancyButton,
  DeleteVacancyButton,
  EditVacancyButton,
  ViewVacancyButton,
} from "./add-vacancy-modal";

export const metadata: Metadata = { title: "Vacancies" };

export default function AdminVacanciesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Vacancies"
        description="Create, publish and close vacancy advertisements."
        action={<AddVacancyButton />}
      />

      <Suspense
        fallback={
          <Card className="px-5 py-10 text-sm text-unn-950/55">Loading vacancies…</Card>
        }
      >
        <VacancyTable />
      </Suspense>
    </div>
  );
}

async function VacancyTable() {
  const vacancies = await listAdminVacancies();

  return (
    <Card className="overflow-hidden">
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="border-b border-unn-950/10 bg-unn-950/[0.02] text-xs uppercase tracking-wider text-unn-950/45">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Position</th>
              <th scope="col" className="px-5 py-3 font-semibold">Category</th>
              <th scope="col" className="px-5 py-3 font-semibold">Closes</th>
              <th scope="col" className="px-5 py-3 font-semibold">Applicants</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-unn-950/[0.07]">
            {vacancies.map((vacancy) => (
              <tr key={vacancy.slug} className="hover:bg-unn-950/[0.015]">
                <td className="px-5 py-4">
                  <p className="font-medium">{vacancy.title}</p>
                  <p className="font-mono text-xs text-unn-950/50">{vacancy.reference}</p>
                </td>
                <td className="px-5 py-4 text-unn-950/70">{vacancy.category}</td>
                <td className="px-5 py-4 text-unn-950/70">{vacancy.closes}</td>
                <td className="px-5 py-4 text-unn-950/50">
                  {vacancy.applicantCount > 0 ? vacancy.applicantCount : "—"}
                </td>
                <td className="px-5 py-4">
                  <StatusPill tone={vacancy.status === "Open" ? "green" : "grey"}>{vacancy.status}</StatusPill>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <ViewVacancyButton vacancy={vacancy} />
                    <EditVacancyButton vacancy={vacancy} />
                    <DeleteVacancyButton vacancy={vacancy} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
