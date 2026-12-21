import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "../../../_components/icons";
import { Card, PageHeader } from "../../_components/ui";

export const metadata: Metadata = { title: "Manage Roles" };

const permissions = ["View applicants", "Review applications", "Manage vacancies", "Manage users", "Manage settings"];

const roles = [
  { name: "Super Admin", detail: "Full access to every part of the dashboard.", granted: [true, true, true, true, true] },
  { name: "Registrar", detail: "Oversees recruitment and final decisions.", granted: [true, true, true, true, false] },
  { name: "Reviewer", detail: "Screens applications and records outcomes.", granted: [true, true, false, false, false] },
  { name: "Viewer", detail: "Read-only access to applications and vacancies.", granted: [true, false, false, false, false] },
];

export default function ManageRolesPage() {
  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/settings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-unn-950/60 hover:text-unn-950"
        >
          <Icon name="arrowLeft" className="size-4" />
          All Settings
        </Link>
        <div className="mt-3">
          <PageHeader
            title="Manage Roles"
            description="Decide what each staff role can see and do."
            action={
              <button
                type="button"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-unn-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-unn-700"
              >
                <Icon name="plus" className="size-4" />
                New role
              </button>
            }
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="border-b border-unn-950/10 bg-unn-950/[0.02] text-xs uppercase tracking-wider text-unn-950/45">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Role</th>
                {permissions.map((permission) => (
                  <th key={permission} scope="col" className="px-3 py-3 text-center font-semibold">
                    {permission}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-unn-950/[0.07]">
              {roles.map((role) => (
                <tr key={role.name}>
                  <th scope="row" className="px-5 py-4 font-normal">
                    <p className="font-medium">{role.name}</p>
                    <p className="text-xs text-unn-950/50">{role.detail}</p>
                  </th>
                  {role.granted.map((granted, index) => (
                    <td key={permissions[index]} className="px-3 py-4 text-center">
                      {granted ? (
                        <Icon name="check" className="mx-auto size-4.5 text-unn-600" />
                      ) : (
                        <span className="text-unn-950/25">—</span>
                      )}
                      <span className="sr-only">
                        {permissions[index]}: {granted ? "allowed" : "not allowed"}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-xs text-unn-950/50">
        These roles are a starting template. Permissions take effect once staff accounts are connected.
      </p>
    </div>
  );
}
