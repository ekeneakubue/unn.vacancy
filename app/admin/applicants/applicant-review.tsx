"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../_components/icons";
import type { ApplicantDetail, ApplicantDocumentItem, ApplicantRefereeItem } from "@/lib/applicant-detail";
import type { ApplicantListItem } from "@/lib/applicant-list";
import { loadApplicantDetail, sendRefereeReminder } from "./actions";

const actionButtonClass =
  "inline-flex h-9 items-center rounded-lg border border-unn-950/15 px-3 text-sm font-medium text-unn-950/75 transition-colors hover:bg-unn-950/5 hover:text-unn-950";

function useReviewDialog(open: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      if (dialogs[dialogs.length - 1] !== dialogRef.current) return;

      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href], iframe",
        ),
      ];
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return { dialogRef, closeRef };
}

function ReviewDialog({
  open,
  title,
  description,
  onClose,
  wide,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  const { dialogRef, closeRef } = useReviewDialog(open, onClose);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
      <button type="button" aria-label={`Close ${title}`} onClick={onClose} className="absolute inset-0 bg-unn-950/50" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${
          wide ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-unn-950/10 px-5 py-4 sm:px-6">
          <div>
            <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
              {title}
            </h2>
            <p className="mt-1 text-sm text-unn-950/55">{description}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-unn-950/55 hover:bg-unn-950/5 hover:text-unn-950"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

function useApplicantDetail(applicantId: string) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<ApplicantDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    loadApplicantDetail(applicantId)
      .then((result) => {
        if (cancelled) return;
        if (result.error || !result.detail) {
          setError(result.error ?? "That application is no longer available.");
          return;
        }
        setDetail(result.detail);
      })
      .catch(() => {
        if (!cancelled) setError("The application details could not be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applicantId, open]);

  function show() {
    setDetail(null);
    setError(null);
    setLoading(true);
    setOpen(true);
  }

  function hide() {
    setOpen(false);
  }

  return { open, detail, error, loading, show, hide };
}

function DetailStatus({ loading, error }: { loading: boolean; error: string | null }) {
  if (loading) return <p className="text-sm text-unn-950/55">Loading application details…</p>;
  if (error) {
    return (
      <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
        <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
        {error}
      </p>
    );
  }
  return null;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">{label}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-unn-950">{value || "—"}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-unn-950/10 pt-5 first:border-t-0 first:pt-0">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Lines({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="text-sm text-unn-950/55">None recorded.</p>;
  return (
    <ul className="space-y-1.5 text-sm text-unn-950">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function documentHref(id: string) {
  return `/api/admin/applicants/documents/${id}`;
}

function DocumentPreview({ document, onClose }: { document: ApplicantDocumentItem; onClose: () => void }) {
  const href = documentHref(document.id);
  const isPdf = document.contentType === "application/pdf";
  const isImage = document.contentType.startsWith("image/");

  return (
    <ReviewDialog
      open
      wide
      title={document.label}
      description={document.originalName}
      onClose={onClose}
    >
      {isPdf ? (
        <iframe title={document.originalName} src={href} className="h-[70dvh] w-full rounded-lg border border-unn-950/10 bg-white" />
      ) : isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={href} alt={document.label} className="mx-auto max-h-[70dvh] w-auto rounded-lg" />
      ) : (
        <p className="text-sm text-unn-950/70">
          This file cannot be previewed here.{" "}
          <a href={href} className="font-medium text-unn-700 hover:underline">
            Open {document.originalName}
          </a>
        </p>
      )}
    </ReviewDialog>
  );
}

function DocumentList({ documents }: { documents: ApplicantDocumentItem[] }) {
  const [preview, setPreview] = useState<ApplicantDocumentItem | null>(null);

  if (documents.length === 0) {
    return <p className="text-sm text-unn-950/55">No documents were uploaded with this application.</p>;
  }

  return (
    <>
      <ul className="divide-y divide-unn-950/10 rounded-xl border border-unn-950/10">
        {documents.map((document) => (
          <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="font-medium">{document.label}</p>
              <p className="truncate text-sm text-unn-950/55">
                {document.originalName} · {formatSize(document.sizeBytes)}
              </p>
            </div>
            <button type="button" onClick={() => setPreview(document)} className={actionButtonClass}>
              View
            </button>
          </li>
        ))}
      </ul>
      {preview && <DocumentPreview document={preview} onClose={() => setPreview(null)} />}
    </>
  );
}

function RefereePanel({
  applicantId,
  referee,
}: {
  applicantId: string;
  referee: ApplicantRefereeItem | undefined;
}) {
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!referee) {
    return <p className="text-sm text-unn-950/55">This referee was not recorded on the application.</p>;
  }

  const refereeNumber = referee.number;

  async function sendReminder() {
    setSending(true);
    setNotice(null);
    setError(null);
    const result = await sendRefereeReminder(applicantId, refereeNumber);
    setSending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setNotice("A reminder has been sent to this referee.");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" value={referee.name} />
        <Field label="Phone number" value={referee.phone} />
        <Field label="Email" value={referee.email} />
        <Field label="Address" value={referee.address} />
      </div>

      {referee.report ? (
        <div className="space-y-4 border-t border-unn-950/10 pt-5">
          <p className="text-sm text-unn-950/55">Report submitted {referee.report.submittedAt}</p>
          <Field label="Applicant's character" value={referee.report.character} />
          <Field label="Applicant's academic records" value={referee.report.academicRecords} />
          <Field label="Applicant's administrative abilities" value={referee.report.administrativeAbilities} />
          <Field label="General comment about the applicant" value={referee.report.generalComment} />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col gap-3 rounded-lg border border-unn-950/10 bg-unn-950/[0.02] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-unn-950/60">This referee has not submitted a report yet.</p>
            <button
              type="button"
              onClick={sendReminder}
              disabled={sending}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-unn-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-unn-500 disabled:cursor-wait disabled:opacity-70"
            >
              {sending ? "Sending…" : "Send reminder"}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          {notice && <p className="text-sm text-unn-800">{notice}</p>}
        </div>
      )}
    </div>
  );
}

function ApplicationDetails({ detail }: { detail: ApplicantDetail }) {
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const [refereeNumber, setRefereeNumber] = useState<1 | 2 | 3 | null>(null);
  const referee = refereeNumber
    ? detail.referees.find((item) => item.number === refereeNumber)
    : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setDocumentsOpen(true)} className={actionButtonClass}>
          Documents
        </button>
        <button type="button" onClick={() => setRefereeNumber(1)} className={actionButtonClass}>
          Referee 1
        </button>
        <button type="button" onClick={() => setRefereeNumber(2)} className={actionButtonClass}>
          Referee 2
        </button>
        <button type="button" onClick={() => setRefereeNumber(3)} className={actionButtonClass}>
          Referee 3
        </button>
      </div>

      <Section title="Application">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Application reference" value={detail.reference} />
          <Field label="Status" value={detail.stage} />
          <Field label="Vacancy" value={`${detail.vacancyTitle} (${detail.vacancyReference})`} />
          <Field label="Submitted" value={detail.submittedAt} />
        </div>
      </Section>

      <Section title="Your details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Surname" value={detail.surname} />
          <Field label="First name" value={detail.firstName} />
          <Field label="Other names" value={detail.otherNames} />
          <Field label="Date of birth" value={detail.dateOfBirth} />
          <Field label="Place of birth" value={detail.placeOfBirth} />
          <Field label="Marital status" value={detail.maritalStatus} />
          <Field label="Nationality" value={detail.nationality} />
          <Field label="State of origin" value={detail.stateOfOrigin} />
          <Field label="Local Government Area" value={detail.lga} />
          <Field label="Email" value={detail.email} />
          <Field label="Phone number" value={detail.phone} />
          <Field label="Alternative telephone number" value={detail.altPhone} />
          <Field label="NIN" value={detail.nin} />
          <Field label="Permanent home address" value={detail.homeAddress} />
          <Field label="Current postal address" value={detail.postalAddress} />
        </div>
        <Field
          label="Children"
          value={
            detail.children.length === 0
              ? "None"
              : detail.children
                  .map((child, index) => `Child ${index + 1}: ${child.name}, ${child.gender}, age ${child.age}`)
                  .join("\n")
          }
        />
      </Section>

      <Section title="Educational Qualifications/Institutions Attended">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Qualifications</p>
          <div className="mt-2">
            <Lines
              items={detail.qualifications.map((item) =>
                [item.qualification, item.grade, item.year].map((part) => part.trim()).filter(Boolean).join(", "),
              )}
            />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Academic and administrative experience</p>
          <div className="mt-2">
            <Lines items={detail.experiences.map((item) => `${item.role}, ${item.organisation} (${item.period})`)} />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Educational institutions attended</p>
          <div className="mt-2">
            <Lines items={detail.institutions.map((item) => `${item.institution}, ${item.programme} (${item.period})`)} />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Professional and academic achievements</p>
          <div className="mt-2">
            <Lines items={detail.achievements.map((item) => `${item.achievement}, ${item.body} (${item.year})`)} />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Community services rendered</p>
          <div className="mt-2">
            <Lines items={detail.communityServices.map((item) => `${item.service}, ${item.organisation} (${item.period})`)} />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">National and international honours and awards</p>
          <div className="mt-2">
            <Lines items={detail.honours.map((item) => `${item.award}, ${item.body} (${item.year})`)} />
          </div>
        </div>
      </Section>

      <Section title="Employment History">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Previous employers</p>
          <div className="mt-2">
            <Lines items={detail.employment.map((item) => `${item.employer}, ${item.post} (${item.date})`)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Present employer" value={detail.presentEmployer} />
          <Field label="Present post" value={detail.presentPost} />
          <Field label="Present salary" value={detail.presentSalary} />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Professional associations</p>
          <div className="mt-2">
            <Lines
              items={detail.associations.map(
                (item) => `${item.association}, ${item.membershipNumber} (${item.year})`,
              )}
            />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-unn-950/45">Extracurricular activities</p>
          <div className="mt-2">
            <Lines items={detail.extracurricular.map((item) => `${item.activity}, ${item.organisation} (${item.period})`)} />
          </div>
        </div>
      </Section>

      <Section title="Referees">
        {detail.referees.map((referee) => (
          <Field
            key={referee.number}
            label={`Referee ${referee.number}`}
            value={`${referee.name}\n${referee.address}\n${referee.email}\n${referee.phone}`}
          />
        ))}
      </Section>

      <Section title="Documents">
        <DocumentList documents={detail.documents} />
      </Section>

      <Section title="Declaration">
        <Field label="Declaration" value={detail.declaration ? "Accepted" : "Not accepted"} />
      </Section>

      <ReviewDialog
        open={documentsOpen}
        title="Application documents"
        description={`${detail.fullName} · ${detail.reference}`}
        onClose={() => setDocumentsOpen(false)}
      >
        <DocumentList documents={detail.documents} />
      </ReviewDialog>

      <ReviewDialog
        open={refereeNumber !== null}
        title={refereeNumber ? `Referee ${refereeNumber}` : "Referee"}
        description={`${detail.fullName} · ${detail.reference}`}
        onClose={() => setRefereeNumber(null)}
      >
        <RefereePanel key={refereeNumber ?? "none"} applicantId={detail.id} referee={referee} />
      </ReviewDialog>
    </div>
  );
}

export function ViewApplicantButton({ applicant }: { applicant: ApplicantListItem }) {
  const { open, detail, error, loading, show, hide } = useApplicantDetail(applicant.id);

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={`View ${applicant.fullName}`}
        className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-unn-600/10 hover:text-unn-700"
      >
        <Icon name="eye" className="size-4" />
      </button>
      <ReviewDialog
        open={open}
        wide
        title="Application details"
        description={`${applicant.fullName} · ${applicant.reference}`}
        onClose={hide}
      >
        <DetailStatus loading={loading} error={error} />
        {detail && <ApplicationDetails detail={detail} />}
      </ReviewDialog>
    </>
  );
}

