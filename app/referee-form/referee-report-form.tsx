"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Icon } from "../_components/icons";
import styles from "./referee-form.module.css";

type Invitation = {
  reference: string;
  email: string;
  applicantName: string;
  position: string;
  refereeName: string;
  presentEmployer: string;
  presentPost: string;
  qualifications: string;
  submitted: boolean;
};

type ReportValues = {
  character: string;
  academicRecords: string;
  administrativeAbilities: string;
  generalComment: string;
  declaration: boolean;
};

const emptyReport: ReportValues = {
  character: "",
  academicRecords: "",
  administrativeAbilities: "",
  generalComment: "",
  declaration: false,
};

export function RefereeReportForm({ reference, email }: { reference: string; email: string }) {
  const missingInvitation = !reference.trim() || !email.trim();
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [values, setValues] = useState<ReportValues>(emptyReport);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!missingInvitation);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ applicantName: string; position: string; reference: string } | null>(null);

  useEffect(() => {
    if (missingInvitation) return;

    let cancelled = false;

    fetch("/api/referee/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, email }),
    })
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as (Invitation & { error?: string }) | null;
        if (cancelled) return;
        if (!response.ok || !body?.reference) {
          setInvitation(null);
          setLookupError(body?.error ?? "The applicant's details could not be loaded.");
          return;
        }
        setLookupError(null);
        setInvitation(body);
      })
      .catch(() => {
        if (!cancelled) {
          setInvitation(null);
          setLookupError("The applicant's details could not be loaded.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reference, email, missingInvitation]);

  const formError =
    submitError ??
    lookupError ??
    (missingInvitation ? "Open the referee form from the invitation email to load the applicant's details." : null);

  function update<K extends keyof ReportValues>(name: K, value: ReportValues[K]) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  function validateReport() {
    const nextErrors: Record<string, string> = {};
    if (!values.character.trim()) nextErrors.character = "Comment on the applicant's character.";
    if (!values.academicRecords.trim()) nextErrors.academicRecords = "Comment on the applicant's academic records.";
    if (!values.administrativeAbilities.trim()) {
      nextErrors.administrativeAbilities = "Comment on the applicant's administrative abilities.";
    }
    if (!values.generalComment.trim()) nextErrors.generalComment = "Enter a general comment about the applicant.";
    if (!values.declaration) nextErrors.declaration = "Confirm that this report is true and may be used for this recruitment.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitReport(event: FormEvent) {
    event.preventDefault();
    if (!invitation || invitation.submitted || submitting) return;
    setSubmitError(null);
    if (!validateReport()) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/referee/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: invitation.reference,
          email: invitation.email,
          ...values,
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | { error?: string; submitted?: boolean; applicantName?: string; position?: string; reference?: string }
        | null;
      if (response.status === 409 && body?.submitted) {
        setInvitation({ ...invitation, submitted: true });
        setSubmitError(body.error ?? "A referee report for this invitation has already been submitted.");
        return;
      }
      if (!response.ok || !body?.submitted) {
        setSubmitError(body?.error ?? "The referee report could not be submitted.");
        return;
      }
      setDone({
        applicantName: body.applicantName ?? invitation.applicantName,
        position: body.position ?? invitation.position,
        reference: body.reference ?? invitation.reference,
      });
    } catch {
      setSubmitError("The referee report could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  const details = useMemo(() => {
    if (!invitation) return [];
    return [
      { label: "Applicant", value: invitation.applicantName },
      { label: "Position", value: invitation.position },
      { label: "Reference", value: invitation.reference },
      { label: "Referee", value: invitation.refereeName },
      {
        label: "Present employment",
        value: [invitation.presentPost, invitation.presentEmployer].filter(Boolean).join(", ") || "—",
      },
      { label: "Qualifications", value: invitation.qualifications || "—" },
    ];
  }, [invitation]);

  if (done) {
    return (
      <section className="rounded-2xl border border-unn-900/10 bg-white p-6 text-unn-950 shadow-2xl shadow-black/20 sm:p-10">
        <span className="grid size-14 place-items-center rounded-full bg-unn-600 text-white">
          <Icon name="check" className="size-7" />
        </span>
        <h2 className="mt-5 font-display text-3xl font-semibold">Referee report received</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-unn-950/65">
          Thank you. Your confidential report for {done.applicantName}, who applied for {done.position}, has been
          submitted. Quote reference {done.reference} in any further correspondence with the Office of the Registrar.
        </p>
      </section>
    );
  }

  const canSubmit = Boolean(invitation && !invitation.submitted);

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr] xl:gap-12">
      <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-unn-300">For referees</p>
          <h2 className="mt-2 font-display text-2xl font-semibold">Confidential report</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            The applicant&apos;s details are loaded from your invitation. The report is used only for this recruitment.
          </p>
        </div>
        <ul className="space-y-3 text-sm text-white/65">
          <li className="flex gap-3">
            <Icon name="lock" className="mt-0.5 size-4 shrink-0 text-unn-300" />
            There is no referee account or password.
          </li>
          <li className="flex gap-3">
            <Icon name="shieldCheck" className="mt-0.5 size-4 shrink-0 text-unn-300" />
            The applicant does not see this report.
          </li>
          <li className="flex gap-3">
            <Icon name="mail" className="mt-0.5 size-4 shrink-0 text-unn-300" />
            Submit one report for each invitation you receive.
          </li>
        </ul>
      </aside>

      <form
        noValidate
        onSubmit={submitReport}
        className="rounded-2xl border border-unn-900/10 bg-white text-unn-950 shadow-2xl shadow-black/20"
      >
        <div className="border-b border-unn-950/10 px-6 py-5 sm:px-8">
          <h2 className="font-display text-2xl font-semibold">Referee report</h2>
          <p className="mt-1 text-sm text-unn-950/60">
            Assess the applicant under each heading. Your comments will be treated in confidence.
          </p>
        </div>

        <div className="space-y-8 px-6 py-6 sm:px-8">
          {formError && (
            <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
              {formError}
            </p>
          )}

          <section className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5">
            <h3 className="text-sm font-semibold text-unn-700">Applicant&apos;s details</h3>
            {loading ? (
              <p className="mt-3 text-sm text-unn-950/60">Loading applicant details…</p>
            ) : details.length > 0 ? (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {details.map((item) => (
                  <div key={item.label} className={item.label === "Qualifications" ? "sm:col-span-2" : undefined}>
                    <dt className="text-xs font-medium uppercase tracking-[0.12em] text-unn-950/45">{item.label}</dt>
                    <dd className="mt-1 whitespace-pre-line text-sm font-medium">{item.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-unn-950/60">Applicant details will appear here when the invitation is recognised.</p>
            )}
          </section>

          {invitation?.submitted ? (
            <p className="text-sm leading-relaxed text-unn-950/65">
              A referee report for {invitation.applicantName} has already been received from this email address.
            </p>
          ) : (
            <>
              <Area
                id="character"
                label="Applicant's character"
                required
                value={values.character}
                error={errors.character}
                onChange={(value) => update("character", value)}
              />
              <Area
                id="academicRecords"
                label="Applicant's academic records"
                required
                value={values.academicRecords}
                error={errors.academicRecords}
                onChange={(value) => update("academicRecords", value)}
              />
              <Area
                id="administrativeAbilities"
                label="Applicant's administrative abilities"
                required
                value={values.administrativeAbilities}
                error={errors.administrativeAbilities}
                onChange={(value) => update("administrativeAbilities", value)}
              />
              <Area
                id="generalComment"
                label="General comment about the applicant"
                required
                value={values.generalComment}
                error={errors.generalComment}
                onChange={(value) => update("generalComment", value)}
              />

              <label className="flex items-start gap-3 text-sm text-unn-950/75">
                <input
                  type="checkbox"
                  checked={values.declaration}
                  onChange={(event) => update("declaration", event.target.checked)}
                  className="mt-1 size-4 rounded accent-unn-600"
                />
                <span>
                  I confirm that this report is true, given in confidence, and may be used by the University of Nigeria,
                  Nsukka for this recruitment.
                </span>
              </label>
              {errors.declaration && <p className="text-sm text-red-700">{errors.declaration}</p>}
            </>
          )}
        </div>

        {!invitation?.submitted && (
          <div className="border-t border-unn-950/10 px-6 py-5 sm:px-8">
            <button
              type="submit"
              disabled={!canSubmit || submitting || loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-unn-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-unn-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? "Submitting report…" : "Submit referee report"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

function Area({
  id,
  label,
  value,
  onChange,
  error,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-unn-950/85">
      {label}
      {required && <span className="text-unn-600"> *</span>}
      <textarea
        id={id}
        rows={5}
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
        className={`${styles.input} mt-2 min-h-32 ${error ? styles.invalid : ""}`}
      />
      {error && <span className="mt-1 block text-sm text-red-700">{error}</span>}
    </label>
  );
}
