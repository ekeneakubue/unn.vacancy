import type { Metadata } from "next";
import { Icon } from "../../_components/icons";
import { Card, PageHeader } from "../_components/ui";

export const metadata: Metadata = { title: "Profile" };

const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 text-sm focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15";

export default function AdminProfilePage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Profile" description="Your staff account details and sign-in security." />

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <Card className="flex flex-col items-center p-6 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-unn-600 font-display text-2xl font-semibold text-white">
            RA
          </span>
          <p className="mt-4 font-semibold">Registrar Admin</p>
          <p className="text-sm text-unn-950/55">Office of the Registrar</p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-unn-600/10 px-3 py-1 text-xs font-medium text-unn-700">
            <Icon name="shieldUser" className="size-3.5" />
            Super Admin
          </span>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="border-b border-unn-950/10 px-6 py-4">
              <h2 className="font-semibold">Account details</h2>
            </div>
            <form className="grid gap-5 p-6 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Full name
                <input className={inputClass} defaultValue="Registrar Admin" />
              </label>
              <label className="text-sm font-medium">
                Staff email
                <input className={inputClass} type="email" placeholder="name@unn.edu.ng" />
              </label>
              <label className="text-sm font-medium">
                Phone number
                <input className={inputClass} type="tel" />
              </label>
              <label className="text-sm font-medium">
                Department
                <input className={inputClass} defaultValue="Office of the Registrar" />
              </label>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  className="inline-flex h-10 items-center rounded-lg bg-unn-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-unn-700"
                >
                  Save changes
                </button>
              </div>
            </form>
          </Card>

          <Card>
            <div className="border-b border-unn-950/10 px-6 py-4">
              <h2 className="font-semibold">Password</h2>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-6">
              <p className="text-sm text-unn-950/60">
                Use a strong password that you do not use anywhere else.
              </p>
              <button
                type="button"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
              >
                <Icon name="lock" className="size-4 text-unn-600" />
                Change password
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
