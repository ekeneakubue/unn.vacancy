"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons";
import { vacancyGuidelineHref } from "@/lib/storage/guideline-href";

export function GuidelineButton({
  slug,
  title,
  className,
  children,
}: {
  slug: string;
  title: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <GuidelineDialog
      slug={slug}
      title={title}
      trigger={(open) => (
        <button type="button" onClick={open} className={className}>
          {children}
        </button>
      )}
    />
  );
}

export function GuidelineDialog({
  slug,
  title,
  trigger,
}: {
  slug: string;
  title: string;
  trigger: (open: () => void) => ReactNode;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const href = vacancyGuidelineHref(slug);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"),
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
  }, [open]);

  useEffect(() => {
    if (!open) return;

    let revoked: string | null = null;
    let cancelled = false;

    fetch(href, { cache: "no-store" })
      .then(async (response) => {
        const type = response.headers.get("content-type") ?? "";
        if (!response.ok || !type.includes("application/pdf")) {
          if (!cancelled) setStatus("missing");
          return;
        }
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        revoked = url;
        setPdfUrl(url);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("missing");
      });

    return () => {
      cancelled = true;
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [href, open]);

  return (
    <>
      {trigger(() => {
        setStatus("loading");
        setPdfUrl(null);
        setOpen(true);
      })}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
            <button
              type="button"
              aria-label="Close guideline dialog"
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-unn-950/60"
            />
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-unn-950/10 px-5 py-4 sm:px-6">
                <div>
                  <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
                    Guidelines
                  </h2>
                  <p className="mt-1 text-sm text-unn-950/55">{title}</p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-unn-950/55 hover:bg-unn-950/5 hover:text-unn-950"
                >
                  <Icon name="close" className="size-5" />
                </button>
              </div>

              <div className="min-h-[24rem] flex-1 bg-unn-950/[0.03]">
                {status === "loading" && (
                  <p className="px-5 py-16 text-center text-sm text-unn-950/55 sm:px-6">
                    Opening the guideline PDF…
                  </p>
                )}
                {status === "missing" && (
                  <p className="px-5 py-16 text-center text-sm text-unn-950/55 sm:px-6">
                    The guideline PDF for this vacancy has not been uploaded yet.
                  </p>
                )}
                {status === "ready" && pdfUrl && (
                  <iframe title={`${title} guidelines`} src={pdfUrl} className="h-[70dvh] w-full bg-white" />
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
