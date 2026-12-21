"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Icon } from "../../../_components/icons";
import { deleteNotificationTemplate, saveNotificationTemplate } from "./actions";

const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 text-sm text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15";

function fitLetterField(field: HTMLTextAreaElement | null) {
  if (!field) return;
  field.style.height = "auto";
  field.style.height = `${field.scrollHeight}px`;
}

export type NotificationMessage = {
  id: string;
  title: string;
  detail: string;
  subject: string;
  letter: string;
};

export function EditNotificationButton({ message }: { message: NotificationMessage }) {
  return (
    <NotificationDialog
      message={message}
      trigger={(open, triggerRef) => (
        <button
          ref={triggerRef}
          type="button"
          onClick={open}
          aria-label={`Edit ${message.title}`}
          className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-unn-600/10 hover:text-unn-700"
        >
          <Icon name="pencil" className="size-4" />
        </button>
      )}
    />
  );
}

export function DeleteNotificationButton({ message }: { message: NotificationMessage }) {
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
    const result = await deleteNotificationTemplate(message.id);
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
        aria-label={`Delete ${message.title}`}
        className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Icon name="trash" className="size-4" />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
            <button
              type="button"
              aria-label="Close delete notification dialog"
              onClick={close}
              className="absolute inset-0 bg-unn-950/50"
            />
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
                    Delete notification
                  </h2>
                  <p className="mt-1 text-sm text-unn-950/60">
                    Delete {message.title}? This removes the email message from the notifications list.
                  </p>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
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
          </div>,
          document.body,
        )}
    </>
  );
}

function NotificationDialog({
  message,
  trigger,
}: {
  message: NotificationMessage;
  trigger: (open: () => void, triggerRef: RefObject<HTMLButtonElement | null>) => ReactNode;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const letterRef = useRef<HTMLTextAreaElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    fitLetterField(letterRef.current);
    titleRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        setError(null);
        setSubmitting(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), textarea:not([disabled])",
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
      trigger?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  function close() {
    setOpen(false);
    setError(null);
    setSubmitting(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    const detail = String(data.get("detail") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();
    const letter = String(data.get("letter") ?? "").trim();

    if (!title || !detail || !subject || !letter) {
      setError("Enter the message title, when it is sent, the email subject and the full letter.");
      return;
    }

    setError(null);
    setSubmitting(true);
    const result = await saveNotificationTemplate({
      id: message.id,
      title,
      detail,
      subject,
      letter,
    });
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
      {trigger(() => {
        setError(null);
        setOpen(true);
      }, triggerRef)}

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
            <button
              type="button"
              aria-label="Close edit notification dialog"
              onClick={close}
              className="absolute inset-0 bg-unn-950/50"
            />
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-unn-950/10 px-5 py-4 sm:px-6">
                <div>
                  <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
                    Edit Notification
                  </h2>
                  <p className="mt-1 text-sm text-unn-950/55">
                    Update this email message sent to applicants or referees.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-unn-950/55 hover:bg-unn-950/5 hover:text-unn-950"
                >
                  <Icon name="close" className="size-5" />
                </button>
              </div>

              <form
                key={message.id}
                noValidate
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="grid gap-4 overflow-y-auto px-5 py-5 sm:px-6">
                  <label className="text-sm font-medium">
                    Message title
                    <input
                      ref={titleRef}
                      name="title"
                      defaultValue={message.title}
                      className={inputClass}
                    />
                  </label>
                  <label className="text-sm font-medium">
                    When it is sent
                    <textarea
                      name="detail"
                      rows={2}
                      defaultValue={message.detail}
                      className="mt-2 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 py-2.5 text-sm text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Email subject
                    <input
                      name="subject"
                      defaultValue={message.subject}
                      className={inputClass}
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Notification letter
                    <textarea
                      ref={letterRef}
                      name="letter"
                      rows={12}
                      defaultValue={message.letter}
                      onInput={(event) => fitLetterField(event.currentTarget)}
                      className="mt-2 min-h-64 w-full resize-y overflow-hidden rounded-lg border border-unn-950/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15"
                    />
                  </label>
                  <p className="text-xs text-unn-950/50">
                    Placeholders such as {"{{position}}"} and {"{{reference}}"} are filled in when the email is sent.
                  </p>

                  {error && (
                    <p
                      ref={errorRef}
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                    >
                      <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                      {error}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-unn-950/10 px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={close}
                    className="inline-flex h-10 items-center rounded-lg border border-unn-950/15 px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-unn-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-unn-700 disabled:cursor-wait disabled:opacity-70"
                  >
                    {submitting ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
