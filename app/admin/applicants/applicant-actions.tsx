"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../../_components/icons";
import type { ApplicantListItem } from "@/lib/applicant-list";
import { deleteApplicant } from "./actions";

export function DeleteApplicantButton({ applicant }: { applicant: ApplicantListItem }) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        setError(null);
        setSubmitting(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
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
      trigger?.focus();
    };
  }, [open]);

  function close() {
    setOpen(false);
    setError(null);
    setSubmitting(false);
  }

  async function confirmDelete() {
    setError(null);
    setSubmitting(true);
    const result = await deleteApplicant(applicant.id);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    close();
    router.refresh();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        aria-label={`Delete ${applicant.fullName}`}
        className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Icon name="trash" className="size-4" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
          <button type="button" aria-label="Close delete applicant dialog" onClick={close} className="absolute inset-0 bg-unn-950/50" />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative w-full max-w-md rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-700">
                <Icon name="trash" className="size-5" />
              </span>
              <div>
                <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
                  Delete applicant
                </h2>
                <p className="mt-1 text-sm text-unn-950/60">
                  Delete {applicant.fullName} ({applicant.reference})? This removes the submitted application and its
                  uploaded documents.
                </p>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                ref={cancelRef}
                type="button"
                onClick={close}
                className="inline-flex h-10 items-center rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={submitting}
                className="inline-flex h-10 items-center rounded-lg bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
