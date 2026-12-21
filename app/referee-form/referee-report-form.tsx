"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "../_components/icons";
import styles from "./referee-form.module.css";

const recommendations = [
  { value: "STRONGLY_RECOMMEND", label: "Strongly recommend" },
  { value: "RECOMMEND", label: "Recommend" },
  { value: "RESERVATIONS", label: "Recommend with reservations" },
  { value: "DO_NOT_RECOMMEND", label: "Do not recommend" },
] as const;

type Invitation = {
  reference: string;
  email: string;
  applicantName: string;
  position: string;
  refereeName: string;
  submitted: boolean;
};

type ReportValues = {
  position: string;
  institution: string;
  phone: string;
  relationship: string;
  periodKnown: string;
  capacity: string;
  knowledge: string;
  suitability: string;
  recommendation: string;
  report: string;
  declaration: boolean;
};

const emptyReport: ReportValues = {
  position: "",
  institution: "",
  phone: "",
  relationship: "",
  periodKnown: "",
  capacity: "",
  knowledge: "",
  suitability: "",
  recommendation: "",
  report: "",
  declaration: false,
};

const capacities = [
  "Academic supervisor",
  "Head of department or unit",
  "Professional colleague",
  "Former employer",
  "Other",
];

export function RefereeReportForm() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [values, setValues] = useState<ReportValues>(emptyReport);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ applicantName: string; position: string; reference: string } | null>(null);

  const alreadySubmitted = Boolean(invitation?.submitted);

  function update<K extends keyof ReportValues>(name: K, value: ReportValues[K]) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  async function findInvitation(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!reference.trim()) nextErrors.reference = "Enter the application reference.";
    if (!email.trim()) nextErrors.email = "Enter the email address named on the application.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setLookingUp(true);
    try {
      const response = await fetch("/api/referee/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, email }),
      });
      const body = (await response.json().catch(() => null)) as (Invitation & { error?: string }) | null;
      if (!response.ok || !body?.reference) {
        setInvitation(null);
        setFormError(body?.error ?? "The referee invitation could not be checked.");
        return;
      }
      setInvitation(body);
      setValues(emptyReport);
    } catch {
      setFormError("The referee invitation could not be checked.");
    } finally {
      setLookingUp(false);
    }
  }

  function validateReport() {
    const nextErrors: Record<string, string> = {};
    if (!values.position.trim()) nextErrors.position = "Enter your official position.";
    if (!values.institution.trim()) nextErrors.institution = "Enter your institution or organisation.";
    if (!values.relationship.trim()) nextErrors.relationship = "Describe your relationship to the applicant.";
    if (!values.periodKnown.trim()) nextErrors.periodKnown = "Enter how long you have known the applicant.";
    if (!values.capacity.trim()) nextErrors.capacity = "Select the capacity in which you know the applicant.";
    if (!values.knowledge.trim()) nextErrors.knowledge = "Describe your knowledge of the applicant's work.";
    if (!values.suitability.trim()) nextErrors.suitability = "Assess the applicant's suitability for the post.";
    if (!values.recommendation) nextErrors.recommendation = "Select a recommendation.";
    if (!values.report.trim()) nextErrors.report = "Enter your confidential report.";
    if (!values.declaration) nextErrors.declaration = "Confirm that this report is true and may be used for this recruitment.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitReport(event: FormEvent) {
    event.preventDefault();
    if (!invitation || submitting) return;
    setFormError(null);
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
        setFormError(body.error ?? "A referee report for this invitation has already been submitted.");
        return;
      }
      if (!response.ok || !body?.submitted) {
        setFormError(body?.error ?? "The referee report could not be submitted.");
        return;
      }
      setDone({
        applicantName: body.applicantName ?? invitation.applicantName,
        position: body.position ?? invitation.position,
        reference: body.reference ?? invitation.reference,
      });
    } catch {
      setFormError("The referee report could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  const summary = useMemo(() => {
    if (!invitation) return null;
    return [
      { label: "Applicant", value: invitation.applicantName },
      { label: "Position", value: invitation.position },
      { label: "Reference", value: invitation.reference },
      { label: "Referee", value: invitation.refereeName },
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

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr] xl:gap-12">
      <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-unn-300">For referees</p>
          <h2 className="mt-2 font-display text-2xl font-semibold">Confidential report</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            Use the application reference and the email address named by the applicant. The report is used only for this
            recruitment.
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

      <div className="space-y-6">
        <form
          noValidate
          onSubmit={findInvitation}
          className="rounded-2xl border border-unn-900/10 bg-white p-6 text-unn-950 shadow-2xl shadow-black/20 sm:p-8"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-unn-600">Step 1 of 2</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">Confirm the invitation</h2>
          <p className="mt-1 text-sm text-unn-950/60">
            Enter the application reference and the email address to which the referee request was sent.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field
              id="reference"
              label="Application reference"
              value={reference}
              error={errors.reference}
              placeholder="UNN/LIB/26/00000"
              onChange={setReference}
            />
            <Field
              id="email"
              label="Referee email"
              type="email"
              value={email}
              error={errors.email}
              placeholder="name@example.com"
              onChange={setEmail}
            />
          </div>

          <button
            type="submit"
            disabled={lookingUp}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-unn-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-unn-700 disabled:cursor-wait disabled:opacity-70"
          >
            {lookingUp ? "Checking invitation…" : "Continue"}
            {!lookingUp && <Icon name="arrowRight" className="size-4" />}
          </button>
        </form>

        {formError && (
          <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
            {formError}
          </p>
        )}

        {invitation && alreadySubmitted && (
          <section className="rounded-2xl border border-unn-900/10 bg-white p-6 text-unn-950 shadow-2xl shadow-black/20 sm:p-8">
            <h2 className="font-display text-2xl font-semibold">Report already submitted</h2>
            <p className="mt-2 text-sm leading-relaxed text-unn-950/65">
              A referee report for {invitation.applicantName} has already been received from this email address.
            </p>
          </section>
        )}

        {invitation && !alreadySubmitted && summary && (
          <form
            noValidate
            onSubmit={submitReport}
            className="rounded-2xl border border-unn-900/10 bg-white text-unn-950 shadow-2xl shadow-black/20"
          >
            <div className="border-b border-unn-950/10 px-6 py-5 sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-unn-600">Step 2 of 2</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Referee report</h2>
              <p className="mt-1 text-sm text-unn-950/60">
                Assess the applicant for this post. Your comments will be treated in confidence.
              </p>
            </div>

            <div className="space-y-8 px-6 py-6 sm:px-8">
              <dl className="grid gap-3 rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5 sm:grid-cols-2">
                {summary.map((item) => (
                  <div key={item.label}>
                    <dt className="text-xs font-medium uppercase tracking-[0.12em] text-unn-950/45">{item.label}</dt>
                    <dd className="mt-1 text-sm font-medium">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <section className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="position"
                  label="Official position"
                  required
                  value={values.position}
                  error={errors.position}
                  onChange={(value) => update("position", value)}
                />
                <Field
                  id="institution"
                  label="Institution or organisation"
                  required
                  value={values.institution}
                  error={errors.institution}
                  onChange={(value) => update("institution", value)}
                />
                <Field
                  id="phone"
                  label="Telephone"
                  type="tel"
                  optional
                  value={values.phone}
                  error={errors.phone}
                  onChange={(value) => update("phone", value)}
                />
                <Field
                  id="relationship"
                  label="Relationship to the applicant"
                  required
                  value={values.relationship}
                  error={errors.relationship}
                  placeholder="e.g. Doctoral supervisor"
                  onChange={(value) => update("relationship", value)}
                />
                <Field
                  id="periodKnown"
                  label="Period known"
                  required
                  value={values.periodKnown}
                  error={errors.periodKnown}
                  placeholder="e.g. 2016 – present"
                  onChange={(value) => update("periodKnown", value)}
                />
                <label className="block text-sm font-medium text-unn-950/85">
                  Capacity in which you know the applicant
                  <span className="text-unn-600"> *</span>
                  <select
                    id="capacity"
                    value={values.capacity}
                    aria-invalid={Boolean(errors.capacity)}
                    onChange={(event) => update("capacity", event.target.value)}
                    className={`${styles.input} mt-2 ${errors.capacity ? styles.invalid : ""}`}
                  >
                    <option value="">Select capacity</option>
                    {capacities.map((capacity) => (
                      <option key={capacity} value={capacity}>
                        {capacity}
                      </option>
                    ))}
                  </select>
                  {errors.capacity && <span className="mt-1 block text-sm text-red-700">{errors.capacity}</span>}
                </label>
              </section>

              <Area
                id="knowledge"
                label="Knowledge of the applicant's work"
                required
                value={values.knowledge}
                error={errors.knowledge}
                onChange={(value) => update("knowledge", value)}
              />
              <Area
                id="suitability"
                label="Suitability for the post"
                required
                value={values.suitability}
                error={errors.suitability}
                onChange={(value) => update("suitability", value)}
              />

              <fieldset>
                <legend className="text-sm font-medium text-unn-950/85">
                  Recommendation
                  <span className="text-unn-600"> *</span>
                </legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {recommendations.map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
                        values.recommendation === option.value
                          ? "border-unn-600 bg-unn-600/[0.06]"
                          : "border-unn-950/10"
                      }`}
                    >
                      <input
                        type="radio"
                        name="recommendation"
                        value={option.value}
                        checked={values.recommendation === option.value}
                        onChange={() => update("recommendation", option.value)}
                        className="accent-unn-600"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
                {errors.recommendation && <p className="mt-2 text-sm text-red-700">{errors.recommendation}</p>}
              </fieldset>

              <Area
                id="report"
                label="Confidential report"
                required
                value={values.report}
                error={errors.report}
                hint="Comment on professional competence, integrity and fitness for the duties of the post."
                onChange={(value) => update("report", value)}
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
            </div>

            <div className="border-t border-unn-950/10 px-6 py-5 sm:px-8">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-unn-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-unn-700 disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? "Submitting report…" : "Submit referee report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  required,
  optional,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-unn-950/85">
      {label}
      {required && <span className="text-unn-600"> *</span>}
      {optional && <span className="ml-1.5 text-xs font-normal text-unn-950/40">Optional</span>}
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
        className={`${styles.input} mt-2 ${error ? styles.invalid : ""}`}
      />
      {error && <span className="mt-1 block text-sm text-red-700">{error}</span>}
    </label>
  );
}

function Area({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-unn-950/85">
      {label}
      {required && <span className="text-unn-600"> *</span>}
      {hint && <span className="mt-1 block text-xs font-normal text-unn-950/50">{hint}</span>}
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
