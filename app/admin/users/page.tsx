import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "../../_components/icons";
import { listStaffUsers } from "@/lib/users";
import { Card, EmptyState, PageHeader, StatusPill } from "../_components/ui";
import { AddUserButton, DeleteUserButton, EditUserButton } from "./add-user-modal";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Users"
        description="Staff accounts with access to the admin dashboard."
        action={
          <div className="flex gap-2">
            <Link
              href="/admin/settings/roles"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
            >
              <Icon name="shieldUser" className="size-4 text-unn-600" />
              Manage Roles
            </Link>
            <AddUserButton />
          </div>
        }
      />

      <Suspense fallback={<Card className="px-5 py-10 text-sm text-unn-950/55">Loading users…</Card>}>
        <UserTable />
      </Suspense>
    </div>
  );
}

async function UserTable() {
  const users = await listStaffUsers();

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 border-b border-unn-950/10 px-5 py-4">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search users</span>
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-unn-950/35"
          />
          <input
            type="search"
            placeholder="Search by name or email"
            className="h-10 w-full rounded-lg border border-unn-950/15 pl-9 pr-3 text-sm placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none"
          />
        </label>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="border-b border-unn-950/10 text-xs uppercase tracking-wider text-unn-950/45">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Name</th>
              <th scope="col" className="px-5 py-3 font-semibold">Email</th>
              <th scope="col" className="px-5 py-3 font-semibold">Role</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3 font-semibold">Last sign-in</th>
              <th scope="col" className="px-5 py-3 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          {users.length > 0 && (
            <tbody className="divide-y divide-unn-950/[0.07]">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-unn-950/[0.015]">
                  <td className="px-5 py-4 font-medium">{user.name}</td>
                  <td className="px-5 py-4 text-unn-950/70">{user.email}</td>
                  <td className="px-5 py-4 text-unn-950/70">{user.role}</td>
                  <td className="px-5 py-4">
                    <StatusPill tone={user.status === "Active" ? "green" : "grey"}>{user.status}</StatusPill>
                  </td>
                  <td className="px-5 py-4 text-unn-950/50">
                    {user.lastSignInAt
                      ? user.lastSignInAt.toLocaleString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Africa/Lagos",
                        })
                      : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <EditUserButton user={user} />
                      <DeleteUserButton user={user} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
      {users.length === 0 && (
        <EmptyState
          icon="users"
          title="No staff users yet"
          detail="Staff accounts added here will be listed in this table."
        />
      )}
    </Card>
  );
}
