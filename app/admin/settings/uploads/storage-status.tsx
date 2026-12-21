"use client";

import { useEffect, useState } from "react";
import { Card } from "../../_components/ui";

type Status = {
  configured: boolean;
  reachable: boolean;
  missing: string[];
};

export function StorageStatus() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/uploads/status", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Storage status could not be checked.");
        return response.json() as Promise<Status>;
      })
      .then((next) => {
        if (active) setStatus(next);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Storage status could not be checked.");
      });
    return () => {
      active = false;
    };
  }, []);

  const label = error
    ? "Unavailable"
    : !status
      ? "Checking"
      : status.reachable
        ? "Connected"
        : status.configured
          ? "Unreachable"
          : "Not connected";

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-unn-950/60">Cloudflare R2</p>
          <p className="mt-1 font-display text-2xl font-semibold">{label}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            status?.reachable ? "bg-unn-600/10 text-unn-700" : "bg-unn-950/[0.06] text-unn-950/65"
          }`}
        >
          Private bucket
        </span>
      </div>
      <p className="mt-3 text-sm text-unn-950/60">
        {error
          ? error
          : !status
            ? "Checking whether the recruitment bucket can be reached."
            : status.reachable
              ? "Applicant documents are stored privately in the configured R2 bucket."
              : status.configured
                ? "The R2 settings are present, but the bucket could not be reached."
                : "Add the R2 settings to the server environment before applications can store documents."}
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
