import type { Metadata } from "next";
import { Icon } from "../../_components/icons";
import { requireStaff, staffInitials } from "@/lib/auth/staff";
import { staffRoles } from "@/lib/users";
import { Card, PageHeader } from "../_components/ui";

export const metadata: Metadata = { title: "Profile" };

export const instant = false;

const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 text-sm focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15";

const roleLabels: Record<string, (typeof staffRoles)[number]> = {
  SUPER_ADMIN: "Super Admin",
  REGISTRAR: "Registrar",
  REVIEWER: "Reviewer",
  VIEWER: "Viewer",
};

export default async function AdminProfilePage() {
  const staff = await requireStaff();
  const role = roleLabels[staff.role] ?? staff.role;

  return (
    <div className="space-y-8">
      <PageHeader title="Profile" description="Your staff account details and sign-in security." />

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <Card className="flex flex-col items-center p-6 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-unn-600 font-display text-2xl font-semibold text-white">
            {staffInitials(staff.name)}
          </span>
          <p className="mt-4 font-semibold">{staff.name}</p>
          <p className="text-sm text-unn-950/55">{staff.department || "Office of the Registrar"}</p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-unn-600/10 px-3 py-1 text-xs font-medium text-unn-700">
            <Icon name="shieldUser" className="size-3.5" />
            {role}
          </span>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="border-b border-unn-950/10 px-6 py-4">
              <h2 className="font-semibold">Account details</h2>
            </div>
            <div className="grid gap-5 p-6 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Full name
                <input className={inputClass} defaultValue={staff.name} readOnly />
              </label>
              <label className="text-sm font-medium">
                Staff email
                <input className={inputClass} type="email" defaultValue={staff.email} readOnly />
              </label>
              <label className="text-sm font-medium">
                Phone number
                <input className={inputClass} type="tel" defaultValue={staff.phone} readOnly />
              </label>
              <label className="text-sm font-medium">
                Department
                <input className={inputClass} defaultValue={staff.department} readOnly />
              </label>
            </div>
          </Card>

          <Card>
            <div className="border-b border-unn-950/10 px-6 py-4">
              <h2 className="font-semibold">Password</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-unn-950/60">
                Ask a Super Admin to update your password from Users if you need to change it.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
