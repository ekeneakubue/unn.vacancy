import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "../../../_components/icons";
import { listNotificationTemplates } from "@/lib/notifications";
import { Card, EmptyState, PageHeader } from "../../_components/ui";
import { MailStatus } from "./mail-status";
import { DeleteNotificationButton, EditNotificationButton } from "./notification-actions";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsSettingsPage() {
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
            title="Notifications"
            description="Email messages sent to applicants and referees."
          />
        </div>
      </div>

      <MailStatus />

      <Suspense fallback={<Card className="px-5 py-10 text-sm text-unn-950/55">Loading notifications…</Card>}>
        <NotificationList />
      </Suspense>
      <p className="text-xs text-unn-950/50">
        These messages are sent through Resend once the mail service is connected. Placeholders such as{" "}
        {"{{position}}"} and {"{{reference}}"} are filled in when the email is sent.
      </p>
    </div>
  );
}

async function NotificationList() {
  const messages = await listNotificationTemplates();

  return (
    <Card className="overflow-hidden">
      {messages.length > 0 ? (
        <ul className="divide-y divide-unn-950/[0.07]">
          {messages.map((message) => (
            <li key={message.id} className="flex items-start gap-4 px-5 py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-unn-600/10 text-unn-600">
                <Icon name="mail" className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{message.title}</p>
                <p className="mt-0.5 text-sm text-unn-950/55">{message.detail}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <EditNotificationButton message={message} />
                <DeleteNotificationButton message={message} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon="bell"
          title="No notification templates"
          detail="Email templates saved for applicants and referees will appear here."
        />
      )}
    </Card>
  );
}
