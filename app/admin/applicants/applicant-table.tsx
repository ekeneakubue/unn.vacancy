"use client";

import { useMemo, useState } from "react";
import { Icon } from "../../_components/icons";
import { Card, EmptyState } from "../_components/ui";
import type { ApplicantListItem } from "@/lib/applicant-list";
import { DeleteApplicantButton } from "./applicant-actions";
import { ViewApplicantButton } from "./applicant-review";

export function ApplicantTable({ applicants }: { applicants: ApplicantListItem[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return applicants;
    return applicants.filter((applicant) =>
      [applicant.fullName, applicant.reference, applicant.email].some((value) => value.toLowerCase().includes(needle)),
    );
  }, [applicants, query]);

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 border-b border-unn-950/10 px-5 py-4">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search applicants</span>
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-unn-950/35"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, reference or email"
            className="h-10 w-full rounded-lg border border-unn-950/15 pl-9 pr-3 text-sm placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none"
          />
        </label>
      </div>

      {applicants.length === 0 ? (
        <EmptyState
          icon="user"
          title="No applicants yet"
          detail="Applications submitted through the portal will be listed here for review."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="No matching applicants"
          detail="Try a different name, application reference or email address."
        />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-unn-950/10 text-xs uppercase tracking-wider text-unn-950/45">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Full name
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Application reference
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Email
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-unn-950/[0.07]">
              {filtered.map((applicant) => (
                <tr key={applicant.id} className="hover:bg-unn-950/[0.015]">
                  <td className="px-5 py-4 font-medium">{applicant.fullName}</td>
                  <td className="px-5 py-4 font-mono text-unn-950/70">{applicant.reference}</td>
                  <td className="px-5 py-4 text-unn-950/70">{applicant.email}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <ViewApplicantButton applicant={applicant} />
                      <DeleteApplicantButton applicant={applicant} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
