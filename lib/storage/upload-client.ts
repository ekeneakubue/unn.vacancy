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
  for (const document of documents) {
    const selected = filesForDocument(document.name, values);
    if (selected.length > MAX_FILES_PER_DOCUMENT) {
      throw new Error(`${document.label} can include at most ${MAX_FILES_PER_DOCUMENT} files.`);
    }
    for (const file of selected) {
      const presign = await readJson<{
        key: string;
        uploadUrl: string;
        headers: Record<string, string>;
        contentType: string;
      }>(
        await fetch("/api/uploads/presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: session.token,
            document: document.name,
            filename: file.name,
            contentType: file.type,
            size: file.size,
          }),
        }),
      );

      const uploaded = await fetch(presign.uploadUrl, {
        method: "PUT",
        headers: presign.headers,
        body: file,
      });
      if (!uploaded.ok) {
        throw new Error(`${file.name} could not be uploaded to storage.`);
      }

      const confirmed = await readJson<StoredFile>(
        await fetch("/api/uploads/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: session.token,
            key: presign.key,
            document: document.name,
            size: file.size,
          }),
        }),
      );
      files.push(confirmed);
    }
  }

  return { stored: true as const, files };
}
