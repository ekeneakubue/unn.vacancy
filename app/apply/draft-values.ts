import { documents, type FormValues } from "./form-config";

export type StoredDraftFile = {
  name: string;
  key: string;
  size: number;
  contentType: string;
};

export function storedDocuments(values: FormValues) {
  return (values.storedDocuments as Record<string, StoredDraftFile[]> | undefined) ?? {};
}

export function storedFilesFor(values: FormValues, name: string) {
  return storedDocuments(values)[name] ?? [];
}

export function serialiseDraftValues(values: FormValues) {
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    if (key === "challengeToken" || key === "verificationToken") continue;
    if (key === "certificates") {
      next.certificates = (values.certificates ?? []).map((entry) => ({
        name: entry.name,
        stored: entry.stored ?? null,
      }));
      continue;
    }
    if (documents.some((document) => document.name === key)) continue;
    if (typeof File !== "undefined" && value instanceof File) continue;
    if (Array.isArray(value) && value.some((item) => typeof File !== "undefined" && item instanceof File)) continue;
    next[key] = value;
  }
  next.storedDocuments = storedDocuments(values);
  return next;
}

export function restoreDraftValues(saved: Record<string, unknown>, empty: FormValues): FormValues {
  const certificates = Array.isArray(saved.certificates)
    ? (saved.certificates as { name?: string; stored?: StoredDraftFile | null }[]).map((entry) => ({
        name: String(entry.name ?? ""),
        file: null,
        stored: entry.stored ?? null,
      }))
    : empty.certificates;

  return {
    ...empty,
    ...saved,
    certificates: certificates.length > 0 ? certificates : empty.certificates,
    storedDocuments: (saved.storedDocuments as Record<string, StoredDraftFile[]> | undefined) ?? {},
    emailVerified: true,
    verifiedEmail: String(saved.email ?? "").trim().toLowerCase(),
  };
}
