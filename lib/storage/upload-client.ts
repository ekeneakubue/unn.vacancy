import { documents, type FormValues } from "@/app/apply/form-config";

const MAX_FILES_PER_DOCUMENT = 20;

function filesForDocument(document: string, values: FormValues) {
  if (document === "docCertificate") {
    return (values.certificates ?? []).map((entry) => entry.file).filter((file): file is File => Boolean(file));
  }
  return (values[document] as File[] | undefined) ?? [];
}

type StoredFile = {
  document: string;
  key: string;
  size: number;
  contentType: string;
  originalName?: string;
  certificateName?: string;
};

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!response.ok) {
    throw new Error(data?.error || "The document could not be stored.");
  }
  return data as T;
}

export async function storageStatus() {
  const response = await fetch("/api/uploads/status", { cache: "no-store" });
  return readJson<{ configured: boolean; reachable: boolean }>(response);
}

export async function storeApplicationDocuments(values: FormValues) {
  const status = await storageStatus();
  if (!status.configured) return { stored: false as const, files: [] as StoredFile[] };
  if (!status.reachable) {
    throw new Error("File storage is configured but the bucket could not be reached.");
  }

  const session = await readJson<{ token: string }>(
    await fetch("/api/uploads/session", { method: "POST" }),
  );

  const files: StoredFile[] = [];
  const certificateEntries = (values.certificates ?? []).filter((entry) => entry.file);

  for (const document of documents) {
    const selected = filesForDocument(document.name, values);
    if (selected.length > MAX_FILES_PER_DOCUMENT) {
      throw new Error(`${document.label} can include at most ${MAX_FILES_PER_DOCUMENT} files.`);
    }
    for (const [index, file] of selected.entries()) {
      const body = new FormData();
      body.set("token", session.token);
      body.set("document", document.name);
      body.set("file", file);
      const certificateName = document.name === "docCertificate" ? certificateEntries[index]?.name.trim() : "";
      if (certificateName) body.set("certificateName", certificateName);

      const stored = await readJson<StoredFile>(
        await fetch("/api/uploads/store", {
          method: "POST",
          body,
        }),
      );
      files.push({
        ...stored,
        originalName: stored.originalName || file.name,
        certificateName: stored.certificateName || certificateName || undefined,
      });
    }
  }

  return { stored: true as const, files };
}
