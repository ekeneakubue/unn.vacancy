"use client";

import { useEffect, useState } from "react";
import { Card } from "../../_components/ui";

type Status = {
  configured: boolean;
  provider: string;
  missing: string[];
};

export function MailStatus() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/mail/status", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Mail status could not be checked.");
        return response.json() as Promise<Status>;
      })
      .then((next) => {
        if (active) setStatus(next);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Mail status could not be checked.");
      });
    return () => {
      active = false;
    };
  }, []);

  const label = error ? "Unavailable" : !status ? "Checking" : status.configured ? "Connected" : "Not connected";

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-unn-950/60">Resend</p>
          <p className="mt-1 font-display text-2xl font-semibold">{label}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            status?.configured ? "bg-unn-600/10 text-unn-700" : "bg-unn-950/[0.06] text-unn-950/65"
          }`}
        >
          Email delivery
        </span>
      </div>
      <p className="mt-3 text-sm text-unn-950/60">
        {error
          ? error
          : !status
            ? "Checking whether Resend can send portal email."
            : status.configured
              ? "Verification codes and notification letters are sent through Resend."
              : "Add the Resend settings to the server environment before the portal can send email."}
      </p>
      {status && status.missing.length > 0 && (
        <ul className="mt-3 space-y-1 font-mono text-xs text-unn-950/55">
          {status.missing.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      )}
    </Card>
  );
}
