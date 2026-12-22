"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Icon } from "../../_components/icons";
import type { Vacancy } from "../../_data/vacancies";
import { GuidelineDialog } from "../../_components/guideline-dialog";
import { guidelineFileProblem, uploadVacancyGuideline } from "@/lib/storage/guideline-client";
import { deleteVacancy, publishVacancy, saveVacancyChanges } from "./actions";

const categories = ["Management", "Academic Staff", "Senior Non-Teaching Staff", "Junior Staff"];

const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 text-sm text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15";

export function AddVacancyButton() {
  return (
    <VacancyDialog
      trigger={(open, triggerRef) => (
        <button
          ref={triggerRef}
          type="button"
          onClick={open}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-unn-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-unn-700"
        >
          <Icon name="plus" className="size-4" />
          New vacancy
        </button>
      )}
    />
  );
}

export function ViewVacancyButton({ vacancy }: { vacancy: Vacancy }) {
  return (
    <VacancyDialog
      vacancy={vacancy}
      trigger={(open, triggerRef) => (
        <button
          ref={triggerRef}
          type="button"
          onClick={open}
          className="text-sm font-medium text-unn-600 hover:underline"
        >
          View
        </button>
      )}
    />
  );
}

export function EditVacancyButton({ vacancy }: { vacancy: Vacancy }) {
  return (
    <VacancyDialog
      vacancy={vacancy}
      mode="edit"
      trigger={(open, triggerRef) => (
        <button
          ref={triggerRef}
          type="button"
          onClick={open}
          aria-label={`Edit ${vacancy.title}`}
          className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-unn-600/10 hover:text-unn-700"
        >
          <Icon name="pencil" className="size-4" />
        </button>
      )}
    />
  );
}

export function DeleteVacancyButton({ vacancy }: { vacancy: Vacancy }) {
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

      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled])"),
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

  function close() {
    setOpen(false);
    setError(null);
    setSubmitting(false);
  }

  async function confirmDelete() {
    setError(null);
    setSubmitting(true);
    const result = await deleteVacancy(vacancy.slug);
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
        aria-label={`Delete ${vacancy.title}`}
        className="grid size-9 place-items-center rounded-lg text-unn-950/55 transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Icon name="trash" className="size-4" />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
            <button
              type="button"
              aria-label="Close delete vacancy dialog"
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
                    Delete vacancy
                  </h2>
                  <p className="mt-1 text-sm text-unn-950/60">
                    Delete {vacancy.title} ({vacancy.reference})? This removes the advertisement
                    from the portal.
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

function VacancyDialog({
  vacancy,
  mode = vacancy ? "view" : "create",
  trigger,
}: {
  vacancy?: Vacancy;
  mode?: "create" | "view" | "edit";
  trigger: (open: () => void, triggerRef: RefObject<HTMLButtonElement | null>) => ReactNode;
}) {
  const editing = mode === "edit";
  const viewing = mode === "view";
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const guidelineInputId = useId();
  const [guidelineFile, setGuidelineFile] = useState<File | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    titleRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (document.querySelectorAll('[role="dialog"]').length > 1) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        setError(null);
        setSubmitting(false);
        setGuidelineFile(null);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]",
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

  function close() {
    setOpen(false);
    setError(null);
    setSubmitting(false);
    setGuidelineFile(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (viewing) {
      close();
      return;
    }

    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    const reference = String(data.get("reference") ?? "").trim();
    const category = String(data.get("category") ?? "");
    const summary = String(data.get("summary") ?? "").trim();
    const salary = String(data.get("salary") ?? "").trim();
    const tenure = String(data.get("tenure") ?? "").trim();
    const closes = String(data.get("closes") ?? "").trim();
    const requirements = String(data.get("requirements") ?? "").trim();

    if (!title || !reference || !category || !summary || !closes || !requirements) {
      setError("Enter the position, reference, category, summary, closing date and requirements.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const uploaded =
        editing && vacancy && guidelineFile
          ? await uploadVacancyGuideline(vacancy.slug, guidelineFile)
          : null;

      const fields = {
        title,
        reference,
        category,
        summary,
        salary,
        tenure,
        closes,
        requirements,
        guidelinesKey: uploaded?.key,
        guidelinesName: uploaded?.name,
      };

      const result =
        editing && vacancy
          ? await saveVacancyChanges({ slug: vacancy.slug, ...fields })
          : await publishVacancy(fields);

      setSubmitting(false);
      if (result.error) {
        setError(result.error);
        return;
      }
    } catch (uploadError) {
      setSubmitting(false);
      setError(uploadError instanceof Error ? uploadError.message : "The guideline PDF could not be stored.");
      return;
    }

    close();
    router.refresh();
  }

  return (
    <>
      {trigger(() => {
        setError(null);
        setGuidelineFile(null);
        setOpen(true);
      }, triggerRef)}

      {open &&
        createPortal(
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 text-left text-unn-950 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label={viewing ? "Close vacancy dialog" : editing ? "Close edit vacancy dialog" : "Close add vacancy dialog"}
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
                  {editing ? "Edit Vacancy" : viewing ? "Vacancy" : "Add New Vacancy"}
                </h2>
                <p className="mt-1 text-sm text-unn-950/55">
                  {editing
                    ? "Update this vacancy advertisement on the recruitment portal."
                    : viewing
                      ? "Advertisement currently listed for this vacancy."
                      : "Publish a vacancy advertisement on the recruitment portal."}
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
              key={vacancy?.slug ?? "new"}
              noValidate
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="grid gap-4 overflow-y-auto px-5 py-5 sm:grid-cols-2 sm:px-6">
                <label className="text-sm font-medium sm:col-span-2">
                  Position
                  <input
                    ref={titleRef}
                    name="title"
                    defaultValue={vacancy?.title}
                    readOnly={viewing}
                    placeholder="e.g. University Librarian"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium">
                  Reference
                  <input
                    name="reference"
                    defaultValue={vacancy?.reference}
                    readOnly={viewing}
                    placeholder="UNP/SSR.37/4/LIB"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium">
                  Category
                  <select
                    name="category"
                    defaultValue={vacancy?.category ?? ""}
                    disabled={viewing}
                    className={`${inputClass} bg-white`}
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Summary
                  <textarea
                    name="summary"
                    rows={3}
                    defaultValue={vacancy?.summary}
                    readOnly={viewing}
                    placeholder="A short description of the post"
                    className="mt-2 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 py-2.5 text-sm text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15"
                  />
                </label>
                <label className="text-sm font-medium">
                  Salary
                  <input
                    name="salary"
                    defaultValue={vacancy?.salary}
                    readOnly={viewing}
                    placeholder="e.g. CONUAS 7"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium">
                  Tenure
                  <input
                    name="tenure"
                    defaultValue={vacancy?.tenure}
                    readOnly={viewing}
                    placeholder="e.g. Single term of five years"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Closes
                  <input
                    name="closes"
                    defaultValue={vacancy?.closes}
                    readOnly={viewing}
                    placeholder="e.g. Six weeks from the date of publication"
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Requirements
                  <textarea
                    name="requirements"
                    rows={4}
                    defaultValue={vacancy?.requirements.join("\n")}
                    readOnly={viewing}
                    placeholder="One requirement per line"
                    className="mt-2 w-full rounded-lg border border-unn-950/15 bg-white px-3.5 py-2.5 text-sm text-unn-950 placeholder:text-unn-950/35 focus:border-unn-600 focus:outline-none focus:ring-3 focus:ring-unn-600/15"
                  />
                </label>

                {(editing || viewing) && vacancy && (
                  <div className="sm:col-span-2">
                    <p className="text-sm font-medium">Guideline PDF</p>
                    <div className="mt-2 rounded-xl border border-unn-950/15 bg-unn-950/[0.02] p-4">
                      {vacancy.guidelinesName ? (
                        <p className="flex items-center gap-2 text-sm">
                          <Icon name="file" className="size-4 shrink-0 text-unn-600" />
                          <GuidelineDialog
                            slug={vacancy.slug}
                            title={vacancy.title}
                            trigger={(open) => (
                              <button
                                type="button"
                                onClick={open}
                                className="min-w-0 truncate font-medium text-unn-700 hover:underline"
                              >
                                {vacancy.guidelinesName}
                              </button>
                            )}
                          />
                        </p>
                      ) : (
                        <p className="text-sm text-unn-950/55">No PDF uploaded yet.</p>
                      )}

                      {editing && (
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <label
                            htmlFor={guidelineInputId}
                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-unn-950/15 bg-white px-4 text-sm font-medium transition-colors hover:bg-unn-950/5"
                          >
                            <Icon name="upload" className="size-4 text-unn-600" />
                            {guidelineFile || vacancy.guidelinesName ? "Replace PDF" : "Upload PDF"}
                          </label>
                          <input
                            id={guidelineInputId}
                            type="file"
                            accept="application/pdf,.pdf"
                            className="sr-only"
                            onChange={(event) => {
                              const file = event.target.files?.[0] ?? null;
                              event.target.value = "";
                              if (!file) return;
                              const problem = guidelineFileProblem(file);
                              if (problem) {
                                setGuidelineFile(null);
                                setError(problem);
                                return;
                              }
                              setError(null);
                              setGuidelineFile(file);
                            }}
                          />
                          {guidelineFile && (
                            <p className="flex min-w-0 items-center gap-2 text-sm">
                              <Icon name="file" className="size-4 shrink-0 text-unn-600" />
                              <span className="truncate">{guidelineFile.name}</span>
                              <button
                                type="button"
                                onClick={() => setGuidelineFile(null)}
                                className="text-unn-950/50 hover:text-unn-950"
                              >
                                Remove
                              </button>
                            </p>
                          )}
                        </div>
                      )}
                      {editing && (
                        <p className="mt-2 text-xs text-unn-950/45">PDF only, up to 10 MB. Saved with the vacancy.</p>
                      )}
                    </div>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 sm:col-span-2"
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
                  {viewing ? "Close" : "Cancel"}
                </button>
                {!viewing && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-unn-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-unn-700 disabled:cursor-wait disabled:opacity-70"
                  >
                    {submitting
                      ? editing
                        ? "Saving…"
                        : "Adding…"
                      : editing
                        ? "Save changes"
                        : "Add vacancy"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
