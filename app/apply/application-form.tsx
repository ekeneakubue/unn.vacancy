"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "../_components/icons";
import {
  applicantFullName,
  childFields,
  documents,
  refereeFields,
  steps,
  summaryGroups,
  validateStep,
  type DocumentSpec,
  type Errors,
  type Field,
  type FormValues,
} from "./form-config";
import { lgasForState } from "./nigerian-lgas";
import { storeApplicationDocuments } from "@/lib/storage/upload-client";
import { restoreDraftValues, serialiseDraftValues, storedFilesFor, type StoredDraftFile } from "./draft-values";
import styles from "./apply.module.css";

const emptyValues: FormValues = {
  qualifications: [{ qualification: "", grade: "", year: "" }],
  experiences: [{ role: "", organisation: "", period: "" }],
  institutions: [{ institution: "", programme: "", period: "" }],
  achievements: [{ achievement: "", body: "", year: "" }],
  communityServices: [{ service: "", organisation: "", period: "" }],
  honours: [{ award: "", body: "", year: "" }],
  employment: [
    { employer: "", post: "", date: "" },
    { employer: "", post: "", date: "" },
    { employer: "", post: "", date: "" },
  ],
  presentEmployment: { employer: "", post: "", salary: "" },
  associations: [{ association: "", membershipNumber: "", year: "" }],
  extracurricular: [{ activity: "", organisation: "", period: "" }],
  certificates: [{ name: "", file: null }],
  storedDocuments: {},
};

export function ApplicationForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [mailNotice, setMailNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const current = steps[step];
  const busy = saving || submitting;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step, reference]);

  function update(name: string, value: unknown) {
    setValues((previous) => {
      const next = { ...previous, [name]: value };
      if (name === "stateOfOrigin") next.lga = "";
      if (name === "email") {
        const nextEmail = String(value ?? "").trim().toLowerCase();
        const verifiedEmail = String(previous.verifiedEmail ?? "").trim().toLowerCase();
        if (!previous.emailVerified || nextEmail !== verifiedEmail) {
          next.emailVerified = false;
          next.verifiedEmail = "";
          next.verificationToken = "";
          next.challengeToken = "";
        }
      }
      return next;
    });
    setErrors((previous) => {
      if (!previous[name] && !(name === "stateOfOrigin" && previous.lga) && name !== "email") return previous;
      const next = { ...previous };
      delete next[name];
      if (name === "stateOfOrigin") delete next.lga;
      if (name === "email") delete next.verificationCode;
      return next;
    });
  }

  function applyExistingApplication(result: {
    submitted?: boolean;
    reference?: string;
    email?: string;
    verificationToken?: string;
    step?: number;
    reached?: number;
    values?: Record<string, unknown>;
  }) {
    const email = String(result.email ?? values.email ?? "").trim().toLowerCase();
    if (result.submitted) {
      setSubmittedNotice(
        result.reference
          ? `An application with this email has been submitted. Reference: ${result.reference}.`
          : "An application with this email has been submitted.",
      );
      return;
    }

    const restored = restoreDraftValues({ ...(result.values ?? {}), email }, emptyValues);
    setValues({
      ...restored,
      email,
      emailVerified: true,
      verifiedEmail: email,
      verificationToken: result.verificationToken ?? "",
    });
    const nextStep = Math.min(Math.max(result.step ?? 1, 1), steps.length - 1);
    setReached(Math.max(result.reached ?? nextStep, nextStep));
    setErrors({});
    setStep(nextStep);
  }

  async function persistDraft(nextStep: number, nextReached: number, currentValues: FormValues) {
    const email = String(currentValues.email ?? "").trim().toLowerCase();
    const verificationToken = String(currentValues.verificationToken ?? "");
    if (!email || !verificationToken) return currentValues;

    let nextValues = currentValues;
    const uploaded = await storeApplicationDocuments(currentValues);
    if (uploaded.files.length > 0) {
      nextValues = mergeUploadedFiles(currentValues, uploaded.files);
      setValues(nextValues);
    }

    const response = await fetch("/api/apply/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        verificationToken,
        step: nextStep,
        reached: nextReached,
        values: serialiseDraftValues(nextValues),
      }),
    });
    const body = (await response.json().catch(() => null)) as
      | { error?: string; submitted?: boolean; reference?: string }
      | null;
    if (response.status === 409 && body?.submitted) {
      applyExistingApplication({ submitted: true, reference: body.reference, email });
      throw new Error(body.error ?? "An application with this email has been submitted.");
    }
    if (!response.ok) {
      throw new Error(body?.error ?? "The application could not be saved.");
    }
    return nextValues;
  }

  async function emailIsVerified(currentValues: FormValues) {
    const email = String(currentValues.email ?? "").trim().toLowerCase();
    const verificationToken = String(currentValues.verificationToken ?? "");
    if (!email || !verificationToken) return false;
    const response = await fetch("/api/apply/verify/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, verificationToken }),
    });
    return response.ok;
  }

  function showStep(target: number) {
    setErrors({});
    setSubmitError(null);
    setStep(target);
  }

  function focusFirstError(found: Errors) {
    const [first] = Object.keys(found);
    if (first) {
      setTimeout(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(), 0);
    }
  }

  function validate(target: number) {
    const found = validateStep(target, values);
    setErrors(found);
    focusFirstError(found);
    return !Object.keys(found).length;
  }

  async function requestStep(target: number) {
    if (busy || target < 0 || target >= steps.length || target === step) return;
    if (target < step) {
      showStep(target);
      return;
    }

    for (let index = step; index < target; index++) {
      const found = validateStep(index, values);
      if (Object.keys(found).length > 0) {
        setStep(index);
        setErrors(found);
        setSubmitError(null);
        focusFirstError(found);
        return;
      }
      if (steps[index]?.kind === "verify" && !(await emailIsVerified(values))) {
        setStep(index);
        setErrors({ verificationCode: "Verify your email address before continuing." });
        setSubmitError(null);
        return;
      }
    }

    showStep(target);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (step < steps.length - 1) {
      if (!validate(step)) return;
      setSaving(true);
      setSubmitError(null);
      try {
        if (current.kind === "verify" && !(await emailIsVerified(values))) {
          setErrors({ verificationCode: "Verify your email address before continuing." });
          return;
        }
        const nextReached = Math.max(reached, step + 1);
        await persistDraft(step + 1, nextReached, values);
        setReached(nextReached);
        showStep(step + 1);
      } catch (error) {
        setSubmitError(error instanceof Error ? error.message : "The application could not be saved.");
      } finally {
        setSaving(false);
      }
      return;
    }
    for (let index = 0; index < steps.length; index++) {
      const found = validateStep(index, values);
      if (Object.keys(found).length > 0) {
        setStep(index);
        setErrors(found);
        focusFirstError(found);
        return;
      }
    }
    if (!(await emailIsVerified(values))) {
      setStep(0);
      setErrors({ verificationCode: "Verify your email address before continuing." });
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const savedValues = await persistDraft(steps.length - 1, steps.length - 1, values);
      const uploaded = await storeApplicationDocuments(savedValues);
      const merged = uploaded.files.length > 0 ? mergeUploadedFiles(savedValues, uploaded.files) : savedValues;
      const response = await fetch("/api/apply/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(merged.email ?? "").trim().toLowerCase(),
          verificationToken: String(merged.verificationToken ?? ""),
          values: serialiseDraftValues(merged),
          files: collectApplicationFiles(merged),
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | {
            reference?: string;
            mailConfigured?: boolean;
            acknowledgementSent?: boolean;
            submitted?: boolean;
            error?: string;
          }
        | null;
      if (response.status === 409 && body?.submitted) {
        applyExistingApplication({
          submitted: true,
          reference: body.reference,
          email: String(merged.email ?? ""),
        });
        return;
      }
      if (!response.ok || !body?.reference) {
        throw new Error(body?.error ?? "The application could not be submitted.");
      }
      setMailNotice(
        body.acknowledgementSent
          ? `A confirmation has been sent to ${String(values.email ?? "").trim()}.`
          : body.mailConfigured
            ? "The application was submitted, but the confirmation email could not be sent."
            : "A confirmation email cannot be sent yet. The mail service is not connected.",
      );
      setReference(body.reference);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "The documents could not be stored.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedNotice) {
    return <SubmittedNotice message={submittedNotice} />;
  }

  if (reference) {
    return <Acknowledgement reference={reference} values={values} mailNotice={mailNotice} />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr] xl:gap-12">
      <Stepper step={step} reached={reached} onSelect={requestStep} />

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.target as HTMLElement).tagName === "INPUT") {
            event.preventDefault();
          }
        }}
        className="min-w-0 rounded-2xl border border-unn-900/10 bg-white text-unn-950 shadow-2xl shadow-black/20"
      >
        <div className="border-b border-unn-950/10 px-6 py-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-unn-600">
            Step {step + 1} of {steps.length}
          </p>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-1 font-display text-2xl font-semibold outline-none"
          >
            {current.title}
          </h2>
          <p className="mt-1 text-sm text-unn-950/60">{current.description}</p>
        </div>

        {(Object.keys(errors).length > 0 || submitError) && (
          <p
            role="alert"
            className="mx-6 mt-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:mx-8"
          >
            <Icon name="alert" className="size-4 shrink-0" />
            {submitError ?? "Please correct the highlighted fields before continuing."}
          </p>
        )}

        <div className="space-y-6 px-6 py-6 sm:px-8">
          {current.kind === "verify" && (
            <VerificationStage
              values={values}
              errors={errors}
              onChange={update}
              onExistingApplication={applyExistingApplication}
            />
          )}

          {current.kind === "details" ? (
            <DetailsFields values={values} errors={errors} onChange={update} />
          ) : (
            current.fields?.map((field) => (
              <TextField
                key={field.name}
                field={field}
                value={(values[field.name] as string) ?? ""}
                error={errors[field.name]}
                onChange={(value) => update(field.name, value)}
              />
            ))
          )}

          {current.kind === "education" && (
            <EducationStage values={values} errors={errors} onChange={update} />
          )}

          {current.kind === "employment" && (
            <EmploymentStage values={values} errors={errors} onChange={update} />
          )}

          {current.kind === "documents" && (
            <DocumentsStage values={values} errors={errors} onChange={update} />
          )}

          {current.kind === "referees" &&
            [1, 2, 3].map((number) => (
              <fieldset key={number} className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5">
                <legend className="px-2 text-sm font-semibold text-unn-700">Referee {number}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  {refereeFields(number).map((field) => (
                    <TextField
                      key={field.name}
                      field={field}
                      value={(values[field.name] as string) ?? ""}
                      error={errors[field.name]}
                      onChange={(value) => update(field.name, value)}
                    />
                  ))}
                </div>
              </fieldset>
            ))}

          {current.kind === "review" && (
            <>
              {summaryGroups.map((group) => (
                <section key={group.title} className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03]">
                  <div className="flex items-center justify-between border-b border-unn-950/10 px-5 py-3">
                    <h3 className="font-semibold">{group.title}</h3>
                      <button
                      type="button"
                      onClick={() => requestStep(group.step)}
                      disabled={busy}
                      className="text-sm font-medium text-unn-700 underline-offset-4 hover:underline disabled:opacity-50"
                    >
                      Edit
                    </button>
                  </div>
                  <dl className="divide-y divide-unn-950/8 px-5">
                    {group.rows.map((row) => (
                      <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
                        <dt className="text-sm text-unn-950/50">{row.label}</dt>
                        <dd className="whitespace-pre-line text-sm text-unn-950/85">{row.value(values)}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}

              <div>
                <label className="flex cursor-pointer gap-3 rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5">
                  <input
                    type="checkbox"
                    name="declaration"
                    checked={Boolean(values.declaration)}
                    onChange={(event) => update("declaration", event.target.checked)}
                    aria-invalid={Boolean(errors.declaration)}
                    className="mt-0.5 size-5 shrink-0 accent-unn-500"
                  />
                  <span className="text-sm leading-relaxed text-unn-950/80">
                    I declare that the information and documents in this application are true, complete
                    and verifiable, and I understand that false information may lead to
                    disqualification.
                  </span>
                </label>
                {errors.declaration && <p className="mt-2 text-sm text-red-700">{errors.declaration}</p>}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-unn-950/10 px-6 py-5 sm:px-8">
          <button
            type="button"
            onClick={() => requestStep(step - 1)}
            disabled={step === 0 || busy}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-unn-950/15 px-5 text-sm font-medium transition-colors hover:border-unn-950/30 hover:bg-unn-950/5 disabled:invisible"
          >
            <Icon name="arrowLeft" className="size-4" />
            Back
          </button>
          <button
            type="submit"
            disabled={busy}
            aria-busy={busy}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-unn-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-unn-500 disabled:cursor-wait disabled:opacity-70"
          >
            {saving
              ? "Saving…"
              : submitting
                ? "Storing documents…"
                : step === steps.length - 1
                  ? "Submit application"
                  : "Save and continue"}
            {busy ? (
              <span
                className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                aria-hidden="true"
              />
            ) : (
              <Icon name={step === steps.length - 1 ? "check" : "arrowRight"} className="size-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function Stepper({
  step,
  reached,
  onSelect,
}: {
  step: number;
  reached: number;
  onSelect: (index: number) => void | Promise<void>;
}) {
  return (
    <>
      <div className="lg:hidden">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{steps[step].title}</span>
          <span className="text-white/55">
            Step {step + 1} of {steps.length}
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-unn-400 transition-all"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
        <ol className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Application steps">
          {steps.map((item, index) => {
            const active = index === step;
            const locked = index > reached;
            return (
              <li key={item.title} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  disabled={locked}
                  aria-current={active ? "step" : undefined}
                  aria-label={`${item.title}, step ${index + 1}`}
                  className={`grid size-9 place-items-center rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? "bg-unn-600 text-white"
                      : locked
                        ? "cursor-not-allowed border border-white/10 text-white/30"
                        : "border border-white/20 text-white/70 hover:border-white/40 hover:text-white"
                  }`}
                >
                  {index + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <nav aria-label="Application steps" className="hidden lg:block">
        <ol className="sticky top-8 space-y-1">
          {steps.map((item, index) => {
            const done = index < reached;
            const active = index === step;
            const locked = index > reached;
            return (
              <li key={item.title}>
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  disabled={locked}
                  aria-current={active ? "step" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    locked
                      ? "cursor-not-allowed text-white/30"
                      : "hover:bg-white/[0.04] hover:text-white"
                  } ${active ? "bg-white/[0.07] font-medium text-white" : locked ? "" : "text-white/70"}`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      done
                        ? "bg-unn-600 text-white"
                        : active
                          ? "border border-unn-300 text-unn-200"
                          : "border border-white/20"
                    }`}
                  >
                    {done ? <Icon name="check" className="size-3.5" /> : index + 1}
                  </span>
                  {item.title}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

const applicationInstructions = [
  "Read the Application Guidelines for University Librarian before you begin.",
  "There is no applicant account, password or dashboard. Every update is sent to the email address you verify.",
  "Applying is free. The University will never ask you to pay for forms, shortlisting, interviews or appointment letters.",
  "Use an email address you check every day and can access for several months.",
  "Have every required document scanned and ready. After you verify your email, you can return with the same address and continue from where you stopped.",
  "Candidates must not be more than 65 years old on 5 April 2027.",
];

function VerificationStage({
  values,
  errors,
  onChange,
  onExistingApplication,
}: {
  values: FormValues;
  errors: Errors;
  onChange: (name: string, value: unknown) => void;
  onExistingApplication: (result: {
    submitted?: boolean;
    reference?: string;
    email?: string;
    verificationToken?: string;
    step?: number;
    reached?: number;
    values?: Record<string, unknown>;
  }) => void;
}) {
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const email = String(values.email ?? "");
  const verified = Boolean(values.emailVerified);
  const challengeToken = String(values.challengeToken ?? "");

  async function sendCode() {
    setNotice(null);
    setSending(true);
    try {
      const response = await fetch("/api/apply/verify/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await response.json().catch(() => null)) as
        | {
            challengeToken?: string;
            alreadyVerified?: boolean;
            submitted?: boolean;
            reference?: string;
            email?: string;
            verificationToken?: string;
            step?: number;
            reached?: number;
            values?: Record<string, unknown>;
            error?: string;
          }
        | null;
      if (!response.ok) {
        setNotice(body?.error ?? "A verification email cannot be sent yet. The mail service is not connected.");
        return;
      }
      if (body?.alreadyVerified) {
        onExistingApplication(body);
        return;
      }
      if (!body?.challengeToken) {
        setNotice("A verification email cannot be sent yet. The mail service is not connected.");
        return;
      }
      onChange("challengeToken", body.challengeToken);
      onChange("emailVerified", false);
      setCode("");
      setNotice("A verification code has been sent to this email address. Enter it below.");
    } catch {
      setNotice("A verification email cannot be sent yet. The mail service is not connected.");
    } finally {
      setSending(false);
    }
  }

  async function confirmCode() {
    setNotice(null);
    setVerifying(true);
    try {
      const response = await fetch("/api/apply/verify/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, challengeToken }),
      });
      const body = (await response.json().catch(() => null)) as
        | {
            verificationToken?: string;
            email?: string;
            submitted?: boolean;
            reference?: string;
            step?: number;
            reached?: number;
            values?: Record<string, unknown>;
            error?: string;
          }
        | null;
      if (!response.ok || !body?.verificationToken) {
        setNotice(body?.error ?? "That verification code is invalid or has expired.");
        return;
      }
      onExistingApplication(body);
      setNotice(body.submitted ? null : "Email address verified.");
    } catch {
      setNotice("That verification code could not be checked. Try again.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <>
      <section className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5">
        <h3 className="font-semibold">Before you apply</h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-unn-950/75">
          {applicationInstructions.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-unn-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5">
        <h3 className="font-semibold">Verify your email address</h3>
        <p className="mt-1 text-sm text-unn-950/60">
          Verify this address once. If it has already been verified, the saved application continues from where it stopped.
        </p>

        <div className="mt-4">
          <TextField
            field={{
              name: "email",
              label: "Email address",
              type: "email",
              required: true,
              disabled: verified,
            }}
            value={email}
            error={errors.email}
            onChange={(value) => onChange("email", value)}
          />
        </div>

        {verified ? (
          <p className="mt-4 rounded-lg border border-unn-200 bg-unn-50 px-4 py-3 text-sm text-unn-800">
            {email} has been verified.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <button
              type="button"
              onClick={sendCode}
              disabled={sending || verifying}
              className="inline-flex h-11 items-center rounded-lg bg-unn-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-unn-500 disabled:opacity-60"
            >
              {sending ? "Checking email…" : challengeToken ? "Resend verification code" : "Continue"}
            </button>

            {challengeToken && (
              <>
                <TextField
                  field={{
                    name: "verificationCode",
                    label: "Verification code",
                    placeholder: "6-digit code",
                    required: true,
                  }}
                  value={code}
                  error={errors.verificationCode}
                  onChange={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))}
                />
                <button
                  type="button"
                  onClick={confirmCode}
                  disabled={verifying || sending}
                  className="inline-flex h-11 items-center rounded-lg border border-unn-950/15 px-5 text-sm font-medium transition-colors hover:border-unn-950/30 hover:bg-unn-950/5 disabled:opacity-60"
                >
                  {verifying ? "Checking code…" : "Verify email"}
                </button>
              </>
            )}

            {!challengeToken && errors.verificationCode && (
              <p className="text-sm text-red-700">{errors.verificationCode}</p>
            )}
          </div>
        )}

        {notice && (
          <p role="status" className="mt-4 text-sm text-unn-950/75">
            {notice}
          </p>
        )}
      </section>
    </>
  );
}

function DetailsFields({
  values,
  errors,
  onChange,
}: {
  values: FormValues;
  errors: Errors;
  onChange: (name: string, value: unknown) => void;
}) {
  const fields = steps.find((item) => item.kind === "details")?.fields ?? [];
  const nameFields = fields.filter((field) => ["surname", "firstName", "otherNames"].includes(field.name));
  const remaining = fields.filter((field) => !["surname", "firstName", "otherNames"].includes(field.name));
  const children = childFields(values);
  const childCount = children.length / 3;

  return (
    <>
      <fieldset>
        <legend className="text-sm font-medium text-unn-950/85">
          Full names <span className="text-unn-600">*</span>
        </legend>
        <div className="mt-2 grid gap-4 sm:grid-cols-3">
          {nameFields.map((field) => (
            <TextField
              key={field.name}
              field={field}
              value={(values[field.name] as string) ?? ""}
              error={errors[field.name]}
              onChange={(value) => onChange(field.name, value)}
            />
          ))}
        </div>
      </fieldset>

      {remaining.flatMap((field) => {
        const state = String(values.stateOfOrigin ?? "").trim();
        const resolved =
          field.name === "lga"
            ? {
                ...field,
                type: "select" as const,
                options: lgasForState(state),
                hint: state ? undefined : "Select a state of origin first.",
                disabled: !state,
              }
            : field;
        const nodes = [
          <TextField
            key={field.name}
            field={resolved}
            value={(values[field.name] as string) ?? ""}
            error={errors[field.name]}
            onChange={(value) => onChange(field.name, value)}
          />,
        ];
        if (field.name === "childCount" && children.length > 0) {
          nodes.push(
            <div key="children" className="space-y-4">
              {Array.from({ length: childCount }, (_, index) => {
                const childFieldsForChild = children.slice(index * 3, index * 3 + 3);
                return (
                  <fieldset
                    key={`child-${index + 1}`}
                    className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5"
                  >
                    <legend className="px-2 text-sm font-semibold text-unn-700">Child {index + 1}</legend>
                    <div className="grid gap-4 sm:grid-cols-3">
                      {childFieldsForChild.map((childField) => (
                        <TextField
                          key={childField.name}
                          field={childField}
                          value={(values[childField.name] as string) ?? ""}
                          error={errors[childField.name]}
                          onChange={(value) => onChange(childField.name, value)}
                        />
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>,
          );
        }
        return nodes;
      })}
    </>
  );
}

function TextField({
  field,
  value,
  error,
  onChange,
}: {
  field: Field;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const describedBy = [field.hint && `${field.name}-hint`, error && `${field.name}-error`]
    .filter(Boolean)
    .join(" ");
  const common = {
    id: field.name,
    name: field.name,
    value,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy || undefined,
    disabled: field.disabled,
    className: `${styles.input} ${error ? styles.invalid : ""}`,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };

  return (
    <div className={field.type === "textarea" ? "sm:col-span-2" : ""}>
      <label htmlFor={field.name} className="block text-sm font-medium text-unn-950/85">
        {field.label}
        {field.required ? (
          <span className="text-unn-600"> *</span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-unn-950/40">Optional</span>
        )}
      </label>
      {field.hint && (
        <p id={`${field.name}-hint`} className="mt-1 text-xs text-unn-950/50">
          {field.hint}
        </p>
      )}
      <div className="mt-2">
        {field.type === "textarea" ? (
          <textarea {...common} rows={4} placeholder={field.placeholder} />
        ) : field.type === "select" ? (
          <select {...common}>
            <option value="">Select…</option>
            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <input
            {...common}
            type={field.type ?? "text"}
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
          />
        )}
      </div>
      {error && (
        <p id={`${field.name}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function DocumentsStage({
  values,
  errors,
  onChange,
}: {
  values: FormValues;
  errors: Errors;
  onChange: (name: string, value: unknown) => void;
}) {
  const certificates = values.certificates ?? [{ name: "", file: null }];
  const certificateSpec = documents.find((document) => document.name === "docCertificate");
  const applicationLetter = documents.find((document) => document.name === "docApplicationLetter");
  const laterDocuments = documents.filter(
    (document) =>
      document.uploadStep !== "education" &&
      document.name !== "docCertificate" &&
      document.name !== "docApplicationLetter",
  );
  const [fileError, setFileError] = useState<string>();

  function updateCertificate(index: number, patch: Partial<(typeof certificates)[number]>) {
    onChange(
      "certificates",
      certificates.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  }

  function chooseCertificate(index: number, list: FileList | null) {
    const file = list?.[0];
    if (!file || !certificateSpec) return;
    if (!certificateSpec.accept.includes(file.type) || file.size > certificateSpec.maxMB * 1024 * 1024) {
      setFileError(`${file.name} must be ${certificateSpec.formats} and no larger than ${certificateSpec.maxMB} MB.`);
      return;
    }
    setFileError(undefined);
    updateCertificate(index, { file, stored: null });
  }

  return (
    <div className="space-y-8">
      {applicationLetter && (
        <FileField
          document={applicationLetter}
          files={(values.docApplicationLetter as File[]) ?? []}
          storedFiles={storedFilesFor(values, "docApplicationLetter")}
          error={errors.docApplicationLetter}
          onChange={(files) => onChange("docApplicationLetter", files)}
          onStoredChange={(storedFiles) =>
            onChange("storedDocuments", {
              ...((values.storedDocuments as Record<string, StoredDraftFile[]>) ?? {}),
              docApplicationLetter: storedFiles,
            })
          }
        />
      )}

      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-unn-950">
            Certificates Upload
            <span className="text-unn-600"> *</span>
          </h3>
          <p className="mt-1 text-xs font-medium text-unn-700">Upload All Certificates Claimed Here</p>
          {certificateSpec && (
            <p className="mt-1 text-xs text-unn-950/50">
              {certificateSpec.formats} · up to {certificateSpec.maxMB} MB each
            </p>
          )}
        </div>

        <div className="space-y-4">
          {certificates.map((entry, index) => {
            const inputId = `certificateFile${index}`;
            return (
              <fieldset key={index} className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <legend className="text-sm font-semibold text-unn-700">Certificate {index + 1}</legend>
                  {certificates.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onChange("certificates", certificates.filter((_, i) => i !== index))}
                      className="inline-flex items-center gap-1.5 text-xs text-unn-950/50 transition-colors hover:text-red-700"
                    >
                      <Icon name="trash" className="size-3.5" />
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <TextField
                    field={{ name: `certificateName${index}`, label: "Certificate Name", required: true }}
                    value={entry.name}
                    onChange={(name) => updateCertificate(index, { name })}
                  />
                  <div>
                    <p className="block text-sm font-medium text-unn-950/85">Upload Button</p>
                    <label
                      htmlFor={inputId}
                      className="mt-2 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:border-unn-950/30 hover:bg-unn-950/5 has-focus-visible:outline-2 has-focus-visible:outline-unn-600"
                    >
                      <Icon name="upload" className="size-4 text-unn-600" />
                      {entry.file || entry.stored ? "Replace file" : "Upload"}
                    </label>
                    <input
                      id={inputId}
                      name={index === 0 ? "certificates" : inputId}
                      type="file"
                      accept={certificateSpec?.accept.join(",")}
                      className="sr-only"
                      onChange={(event) => {
                        chooseCertificate(index, event.target.files);
                        event.target.value = "";
                      }}
                    />
                  </div>
                </div>
                {(entry.file || entry.stored) && (
                  <p className="mt-3 flex items-center gap-2 text-sm text-unn-950/75">
                    <Icon name="file" className="size-4 text-unn-600" />
                    {entry.file?.name ?? entry.stored?.name}
                  </p>
                )}
              </fieldset>
            );
          })}
        </div>
        {(errors.certificates || fileError) && (
          <p className="text-sm text-red-700">{fileError ?? errors.certificates}</p>
        )}
        <button
          type="button"
          onClick={() => onChange("certificates", [...certificates, { name: "", file: null }])}
          className="inline-flex items-center gap-2 text-sm font-medium text-unn-700 transition-colors hover:text-unn-800"
        >
          <Icon name="plus" className="size-4" />
          Add certificate
        </button>
      </section>

      {laterDocuments.map((document) => (
        <FileField
          key={document.name}
          document={document}
          files={(values[document.name] as File[]) ?? []}
          storedFiles={storedFilesFor(values, document.name)}
          error={errors[document.name]}
          onChange={(files) => onChange(document.name, files)}
          onStoredChange={(storedFiles) =>
            onChange("storedDocuments", {
              ...((values.storedDocuments as Record<string, StoredDraftFile[]>) ?? {}),
              [document.name]: storedFiles,
            })
          }
        />
      ))}
    </div>
  );
}

function FileField({
  document,
  files,
  storedFiles = [],
  error,
  onChange,
  onStoredChange,
}: {
  document: DocumentSpec;
  files: File[];
  storedFiles?: StoredDraftFile[];
  error?: string;
  onChange: (files: File[]) => void;
  onStoredChange?: (files: StoredDraftFile[]) => void;
}) {
  const [localError, setLocalError] = useState<string>();
  const message = localError ?? error;
  const inputId = `${document.name}-input`;

  function add(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list);
    const rejected = incoming.find(
      (file) =>
        !document.accept.includes(file.type) || file.size > document.maxMB * 1024 * 1024,
    );
    if (rejected) {
      setLocalError(
        `${rejected.name} must be ${document.formats} and no larger than ${document.maxMB} MB.`,
      );
      return;
    }
    setLocalError(undefined);
    if (!document.multiple) onStoredChange?.([]);
    onChange(document.multiple ? [...files, ...incoming] : incoming.slice(0, 1));
  }

  return (
    <div
      className={`rounded-xl border bg-unn-950/[0.03] p-5 ${message ? "border-red-300" : "border-unn-950/10"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">
            {document.label}
            {document.required ? (
              <span className="text-unn-600"> *</span>
            ) : (
              <span className="ml-1.5 text-xs font-normal text-unn-950/40">Optional</span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-unn-950/50">
            {document.formats} · up to {document.maxMB} MB{document.multiple ? " each" : ""}
          </p>
          {document.note && <p className="mt-1 text-xs font-medium text-unn-700">{document.note}</p>}
        </div>
        <label
          htmlFor={inputId}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:border-unn-950/30 hover:bg-unn-950/5 has-focus-visible:outline-2 has-focus-visible:outline-unn-600"
        >
          <Icon name="upload" className="size-4 text-unn-600" />
          {(files.length > 0 || storedFiles.length > 0) && !document.multiple ? "Replace file" : "Choose file"}
        </label>
        <input
          id={inputId}
          name={document.name}
          type="file"
          accept={document.accept.join(",")}
          multiple={document.multiple}
          aria-invalid={Boolean(message)}
          className="sr-only"
          onChange={(event) => {
            add(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {(storedFiles.length > 0 || files.length > 0) && (
        <ul className="mt-4 space-y-2">
          {storedFiles.map((file, index) => (
            <li
              key={`${file.key}-${index}`}
              className="flex items-center gap-3 rounded-lg bg-unn-950/[0.04] px-3 py-2 text-sm"
            >
              <Icon name="file" className="size-4 shrink-0 text-unn-600" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-xs text-unn-950/50">{formatSize(file.size)}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onStoredChange?.(storedFiles.filter((_, i) => i !== index))}
                className="text-unn-950/45 transition-colors hover:text-red-700"
              >
                <Icon name="trash" className="size-4" />
              </button>
            </li>
          ))}
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 rounded-lg bg-unn-950/[0.04] px-3 py-2 text-sm"
            >
              <Icon name="file" className="size-4 shrink-0 text-unn-600" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-xs text-unn-950/50">{formatSize(file.size)}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                className="text-unn-950/45 transition-colors hover:text-red-700"
              >
                <Icon name="trash" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {message && <p className="mt-3 text-sm text-red-700">{message}</p>}
    </div>
  );
}

function TableInput({
  name,
  label,
  value,
  placeholder,
  invalid,
  onChange,
}: {
  name: string;
  label: string;
  value: string;
  placeholder?: string;
  invalid?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <input
      id={name}
      name={name}
      aria-label={label}
      value={value}
      placeholder={placeholder}
      aria-invalid={Boolean(invalid)}
      className={`${styles.tableInput} ${invalid ? styles.invalid : ""}`}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function EmploymentStage({
  values,
  errors,
  onChange,
}: {
  values: FormValues;
  errors: Errors;
  onChange: (name: string, value: unknown) => void;
}) {
  const present = values.presentEmployment ?? { employer: "", post: "", salary: "" };

  function updatePresent(patch: Partial<typeof present>) {
    onChange("presentEmployment", { ...present, ...patch });
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">
          Employment History
          <span className="text-unn-600"> *</span>
        </h3>
        <div className="overflow-x-auto rounded-xl border border-unn-950/10">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead className="bg-unn-950/[0.04] text-xs uppercase tracking-wider text-unn-950/55">
              <tr>
                <th scope="col" className="px-3 py-3 font-semibold">Previous Employers</th>
                <th scope="col" className="px-3 py-3 font-semibold">Post held</th>
                <th scope="col" className="px-3 py-3 font-semibold">Date</th>
                <th scope="col" className="w-12 px-3 py-3"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-unn-950/10">
              {values.employment.map((entry, index) => (
                <tr key={index}>
                  <td className="px-3 py-2">
                    <TableInput
                      name={`previousEmployer${index}`}
                      label={`Previous employer ${index + 1}`}
                      value={entry.employer}
                      invalid={Boolean(errors.employment)}
                      onChange={(employer) =>
                        onChange(
                          "employment",
                          values.employment.map((item, i) => (i === index ? { ...item, employer } : item)),
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <TableInput
                      name={`previousPost${index}`}
                      label={`Post held ${index + 1}`}
                      value={entry.post}
                      invalid={Boolean(errors.employment)}
                      onChange={(post) =>
                        onChange(
                          "employment",
                          values.employment.map((item, i) => (i === index ? { ...item, post } : item)),
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <TableInput
                      name={`previousDate${index}`}
                      label={`Date ${index + 1}`}
                      value={entry.date}
                      placeholder="e.g. 2012 – 2018"
                      invalid={Boolean(errors.employment)}
                      onChange={(date) =>
                        onChange(
                          "employment",
                          values.employment.map((item, i) => (i === index ? { ...item, date } : item)),
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    {values.employment.length > 3 && (
                      <button
                        type="button"
                        aria-label={`Remove employment row ${index + 1}`}
                        onClick={() => onChange("employment", values.employment.filter((_, i) => i !== index))}
                        className="text-unn-950/45 transition-colors hover:text-red-700"
                      >
                        <Icon name="trash" className="size-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <input type="hidden" name="employment" />
        {errors.employment && <p className="text-sm text-red-700">{errors.employment}</p>}
        <button
          type="button"
          onClick={() => onChange("employment", [...values.employment, { employer: "", post: "", date: "" }])}
          className="inline-flex items-center gap-2 text-sm font-medium text-unn-700 transition-colors hover:text-unn-800"
        >
          <Icon name="plus" className="size-4" />
          Add more employment
        </button>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">
          Present Employment
          <span className="text-unn-600"> *</span>
        </h3>
        <div className="overflow-x-auto rounded-xl border border-unn-950/10">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead className="bg-unn-950/[0.04] text-xs uppercase tracking-wider text-unn-950/55">
              <tr>
                <th scope="col" className="px-3 py-3 font-semibold">Employer</th>
                <th scope="col" className="px-3 py-3 font-semibold">Post</th>
                <th scope="col" className="px-3 py-3 font-semibold">Salary</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-3 py-2">
                  <TableInput
                    name="presentEmployer"
                    label="Present employer"
                    value={present.employer}
                    invalid={Boolean(errors.presentEmployment)}
                    onChange={(employer) => updatePresent({ employer })}
                  />
                </td>
                <td className="px-3 py-2">
                  <TableInput
                    name="presentPost"
                    label="Present post"
                    value={present.post}
                    invalid={Boolean(errors.presentEmployment)}
                    onChange={(post) => updatePresent({ post })}
                  />
                </td>
                <td className="px-3 py-2">
                  <TableInput
                    name="presentSalary"
                    label="Present salary"
                    value={present.salary}
                    invalid={Boolean(errors.presentEmployment)}
                    onChange={(salary) => updatePresent({ salary })}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <input type="hidden" name="presentEmployment" />
        {errors.presentEmployment && <p className="text-sm text-red-700">{errors.presentEmployment}</p>}
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">Professional Associations</h3>
        <RepeatList
          name="associations"
          entries={values.associations}
          error={errors.associations}
          itemLabel="Association"
          addLabel="Add association"
          blank={{ association: "", membershipNumber: "", year: "" }}
          onChange={(entries) => onChange("associations", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `association${index}`, label: "Association", required: true }}
                value={entry.association}
                onChange={(value) => change({ association: value })}
              />
              <TextField
                field={{ name: `associationNumber${index}`, label: "Membership number", required: true }}
                value={entry.membershipNumber}
                onChange={(value) => change({ membershipNumber: value })}
              />
              <TextField
                field={{ name: `associationYear${index}`, label: "Year", required: true }}
                value={entry.year}
                onChange={(value) => change({ year: value })}
              />
            </div>
          )}
        />
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">Extracurricular activities</h3>
        <RepeatList
          name="extracurricular"
          entries={values.extracurricular}
          error={errors.extracurricular}
          itemLabel="Activity"
          addLabel="Add activity"
          blank={{ activity: "", organisation: "", period: "" }}
          onChange={(entries) => onChange("extracurricular", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `activity${index}`, label: "Activity" }}
                value={entry.activity}
                onChange={(value) => change({ activity: value })}
              />
              <TextField
                field={{ name: `activityOrganisation${index}`, label: "Organisation" }}
                value={entry.organisation}
                onChange={(value) => change({ organisation: value })}
              />
              <TextField
                field={{ name: `activityPeriod${index}`, label: "Period" }}
                value={entry.period}
                onChange={(value) => change({ period: value })}
              />
            </div>
          )}
        />
      </section>
    </div>
  );
}

function EducationStage({
  values,
  errors,
  onChange,
}: {
  values: FormValues;
  errors: Errors;
  onChange: (name: string, value: unknown) => void;
}) {
  const publications = documents.find((document) => document.name === "docPublications");

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">Qualifications</h3>
        <RepeatList
          name="qualifications"
          entries={values.qualifications}
          error={errors.qualifications}
          itemLabel="Qualification"
          addLabel="Add qualification"
          blank={{ qualification: "", grade: "", year: "" }}
          onChange={(entries) => onChange("qualifications", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `qualification${index}`, label: "Qualification", placeholder: "e.g. Ph.D. Library and Information Science", required: true }}
                value={entry.qualification}
                onChange={(value) => change({ qualification: value })}
              />
              <TextField
                field={{ name: `qualificationGrade${index}`, label: "Class / grade" }}
                value={entry.grade}
                onChange={(value) => change({ grade: value })}
              />
              <TextField
                field={{ name: `qualificationYear${index}`, label: "Year obtained", placeholder: "e.g. 2004", required: true }}
                value={entry.year}
                onChange={(value) => change({ year: value })}
              />
            </div>
          )}
        />
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">Academic and Administrative Experience</h3>
        <RepeatList
          name="experiences"
          entries={values.experiences}
          error={errors.experiences}
          itemLabel="Experience"
          addLabel="Add experience"
          blank={{ role: "", organisation: "", period: "" }}
          onChange={(entries) => onChange("experiences", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `experienceRole${index}`, label: "Post / role", required: true }}
                value={entry.role}
                onChange={(value) => change({ role: value })}
              />
              <TextField
                field={{ name: `experienceOrganisation${index}`, label: "Institution or organisation", required: true }}
                value={entry.organisation}
                onChange={(value) => change({ organisation: value })}
              />
              <TextField
                field={{ name: `experiencePeriod${index}`, label: "Period", placeholder: "e.g. 2012 – present", required: true }}
                value={entry.period}
                onChange={(value) => change({ period: value })}
              />
            </div>
          )}
        />
      </section>

      {publications && (
        <FileField
          document={{
            ...publications,
            label: "Upload list of publications with relevant details",
          }}
          files={(values.docPublications as File[]) ?? []}
          storedFiles={storedFilesFor(values, "docPublications")}
          error={errors.docPublications}
          onChange={(files) => onChange("docPublications", files)}
          onStoredChange={(storedFiles) =>
            onChange("storedDocuments", { ...((values.storedDocuments as Record<string, StoredDraftFile[]>) ?? {}), docPublications: storedFiles })
          }
        />
      )}

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">Educational Institutions attended</h3>
        <RepeatList
          name="institutions"
          entries={values.institutions}
          error={errors.institutions}
          itemLabel="Institution"
          addLabel="Add institution"
          blank={{ institution: "", programme: "", period: "" }}
          onChange={(entries) => onChange("institutions", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `attendedInstitution${index}`, label: "Institution", required: true }}
                value={entry.institution}
                onChange={(value) => change({ institution: value })}
              />
              <TextField
                field={{ name: `attendedProgramme${index}`, label: "Programme", required: true }}
                value={entry.programme}
                onChange={(value) => change({ programme: value })}
              />
              <TextField
                field={{ name: `attendedPeriod${index}`, label: "Period attended", placeholder: "e.g. 2001 – 2004", required: true }}
                value={entry.period}
                onChange={(value) => change({ period: value })}
              />
            </div>
          )}
        />
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">Professional and Academic Achievements</h3>
        <RepeatList
          name="achievements"
          entries={values.achievements}
          error={errors.achievements}
          itemLabel="Achievement"
          addLabel="Add achievement"
          blank={{ achievement: "", body: "", year: "" }}
          onChange={(entries) => onChange("achievements", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `achievement${index}`, label: "Achievement" }}
                value={entry.achievement}
                onChange={(value) => change({ achievement: value })}
              />
              <TextField
                field={{ name: `achievementBody${index}`, label: "Awarding body" }}
                value={entry.body}
                onChange={(value) => change({ body: value })}
              />
              <TextField
                field={{ name: `achievementYear${index}`, label: "Year" }}
                value={entry.year}
                onChange={(value) => change({ year: value })}
              />
            </div>
          )}
        />
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">Community Services Rendered</h3>
        <RepeatList
          name="communityServices"
          entries={values.communityServices}
          error={errors.communityServices}
          itemLabel="Community service"
          addLabel="Add community service"
          blank={{ service: "", organisation: "", period: "" }}
          onChange={(entries) => onChange("communityServices", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `communityService${index}`, label: "Service rendered" }}
                value={entry.service}
                onChange={(value) => change({ service: value })}
              />
              <TextField
                field={{ name: `communityOrganisation${index}`, label: "Organisation or community" }}
                value={entry.organisation}
                onChange={(value) => change({ organisation: value })}
              />
              <TextField
                field={{ name: `communityPeriod${index}`, label: "Period" }}
                value={entry.period}
                onChange={(value) => change({ period: value })}
              />
            </div>
          )}
        />
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-unn-950">National and International Honours and Awards</h3>
        <RepeatList
          name="honours"
          entries={values.honours}
          error={errors.honours}
          itemLabel="Honour or award"
          addLabel="Add honour or award"
          blank={{ award: "", body: "", year: "" }}
          onChange={(entries) => onChange("honours", entries)}
          render={(entry, change, index) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                field={{ name: `honourAward${index}`, label: "Honour or award" }}
                value={entry.award}
                onChange={(value) => change({ award: value })}
              />
              <TextField
                field={{ name: `honourBody${index}`, label: "Awarding body" }}
                value={entry.body}
                onChange={(value) => change({ body: value })}
              />
              <TextField
                field={{ name: `honourYear${index}`, label: "Year" }}
                value={entry.year}
                onChange={(value) => change({ year: value })}
              />
            </div>
          )}
        />
      </section>
    </div>
  );
}

function RepeatList<T extends object>({
  name,
  entries,
  error,
  itemLabel,
  addLabel,
  blank,
  onChange,
  render,
}: {
  name: string;
  entries: T[];
  error?: string;
  itemLabel: string;
  addLabel: string;
  blank: T;
  onChange: (entries: T[]) => void;
  render: (entry: T, change: (patch: Partial<T>) => void, index: number) => ReactNode;
}) {
  return (
    <div>
      <div className="space-y-4">
        {entries.map((entry, index) => (
          <fieldset key={index} className="rounded-xl border border-unn-950/10 bg-unn-950/[0.03] p-5">
            <div className="mb-4 flex items-center justify-between">
              <legend className="text-sm font-semibold text-unn-700">
                {itemLabel} {index + 1}
              </legend>
              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(entries.filter((_, i) => i !== index))}
                  className="inline-flex items-center gap-1.5 text-xs text-unn-950/50 transition-colors hover:text-red-700"
                >
                  <Icon name="trash" className="size-3.5" />
                  Remove
                </button>
              )}
            </div>
            {render(
              entry,
              (patch) => onChange(entries.map((item, i) => (i === index ? { ...item, ...patch } : item))),
              index,
            )}
          </fieldset>
        ))}
      </div>
      <input type="hidden" name={name} />
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
      <button
        type="button"
        onClick={() => onChange([...entries, blank])}
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-unn-700 transition-colors hover:text-unn-800"
      >
        <Icon name="plus" className="size-4" />
        {addLabel}
      </button>
    </div>
  );
}

function SubmittedNotice({ message }: { message: string }) {
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-unn-900/70 p-6 text-center sm:p-10">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-unn-600 text-white">
        <Icon name="check" className="size-7" />
      </span>
      <h2 className="mt-5 font-display text-3xl font-semibold">Application already submitted</h2>
      <p className="mt-3 leading-relaxed text-white/65">{message}</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-medium text-white/70 transition-colors hover:text-white"
      >
        Back to home
      </Link>
    </section>
  );
}

function mergeUploadedFiles(
  values: FormValues,
  uploaded: { document: string; key: string; size: number; contentType: string; originalName?: string; certificateName?: string }[],
): FormValues {
  const stored = { ...((values.storedDocuments as Record<string, StoredDraftFile[]>) ?? {}) };
  const certificates = [...(values.certificates ?? [])];
  let certificateIndex = 0;

  for (const file of uploaded) {
    const entry = {
      name: file.originalName || file.key.split("/").pop() || "document",
      key: file.key,
      size: file.size,
      contentType: file.contentType,
    };
    if (file.document === "docCertificate") {
      while (certificateIndex < certificates.length && !certificates[certificateIndex]?.file) {
        certificateIndex += 1;
      }
      if (certificates[certificateIndex]) {
        certificates[certificateIndex] = { ...certificates[certificateIndex], stored: entry, file: null };
      }
      certificateIndex += 1;
      continue;
    }
    stored[file.document] = [...(stored[file.document] ?? []), entry];
  }

  const next: FormValues = { ...values, storedDocuments: stored, certificates };
  for (const document of documents) {
    if (document.name === "docCertificate") continue;
    if (uploaded.some((file) => file.document === document.name)) next[document.name] = [];
  }
  return next;
}

function collectApplicationFiles(values: FormValues) {
  const files: {
    document: string;
    key: string;
    size: number;
    contentType: string;
    originalName?: string;
    certificateName?: string;
  }[] = [];
  const stored = (values.storedDocuments as Record<string, StoredDraftFile[]>) ?? {};
  for (const [document, entries] of Object.entries(stored)) {
    for (const entry of entries) {
      files.push({ document, ...entry, originalName: entry.name });
    }
  }
  for (const certificate of values.certificates ?? []) {
    if (!certificate.stored) continue;
    files.push({
      document: "docCertificate",
      ...certificate.stored,
      originalName: certificate.stored.name,
      certificateName: certificate.name,
    });
  }
  return files;
}

function Acknowledgement({
  reference,
  values,
  mailNotice,
}: {
  reference: string;
  values: FormValues;
  mailNotice: string | null;
}) {
  const email = values.email as string;

  function download() {
    const lines = [
      "UNIVERSITY OF NIGERIA, NSUKKA",
      "Office of the Registrar",
      "",
      "Application acknowledgement slip",
      "Position: University Librarian",
      "Advert reference: UNP/SSR.37/4/LIB",
      `Application reference: ${reference}`,
      `Applicant: ${applicantFullName(values)}`,
      `Email: ${email}`,
      `Submitted: ${new Date().toLocaleString("en-NG")}`,
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${reference.replaceAll("/", "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section
      aria-labelledby="ack-title"
      className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-unn-900/70 p-6 text-center sm:p-10"
    >
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-unn-600 text-white">
        <Icon name="check" className="size-7" />
      </span>
      <h2 id="ack-title" className="mt-5 font-display text-3xl font-semibold">
        Application submitted
      </h2>
      <p className="mt-3 leading-relaxed text-white/65">
        Your application for University Librarian has been submitted.{" "}
        {mailNotice ?? `A confirmation will be sent to ${email}.`}
      </p>

      <div className={`${styles.printArea} mt-8 rounded-xl border border-unn-400/30 bg-unn-600/10 px-5 py-4`}>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
          Your application reference
        </p>
        <p className="mt-1 font-mono text-2xl font-semibold text-unn-200">{reference}</p>
        <p className="mt-2 text-sm text-white/55">
          Quote this reference in any correspondence about your application.
        </p>
      </div>

      <div className={`${styles.noPrint} mt-8 flex flex-col justify-center gap-3 sm:flex-row`}>
        <button
          type="button"
          onClick={download}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-unn-600 px-6 text-sm font-semibold transition-colors hover:bg-unn-500"
        >
          <Icon name="download" className="size-4" />
          Download slip
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/20 px-6 text-sm font-medium transition-colors hover:border-white/40 hover:bg-white/5"
        >
          <Icon name="printer" className="size-4" />
          Print
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-medium text-white/70 transition-colors hover:text-white"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
