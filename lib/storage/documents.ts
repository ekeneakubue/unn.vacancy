import { documents, type DocumentSpec } from "@/app/apply/form-config";

const extensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export function documentSpec(name: string): DocumentSpec | undefined {
  return documents.find((document) => document.name === name);
}

export function extensionFor(contentType: string, filename: string) {
  if (extensions[contentType]) return extensions[contentType];
  const match = filename.toLowerCase().match(/\.([a-z0-9]+)$/);
  if (match?.[1] === "jpeg") return "jpg";
  if (match?.[1] === "jpg" || match?.[1] === "png" || match?.[1] === "pdf") return match[1];
  return null;
}

export function contentTypeFor(contentType: string, filename: string) {
  if (extensions[contentType]) return contentType;
  const extension = extensionFor("", filename);
  if (extension === "pdf") return "application/pdf";
  if (extension === "jpg") return "image/jpeg";
  if (extension === "png") return "image/png";
  return null;
}

export function validateUpload(input: {
  document: string;
  filename: string;
  contentType: string;
  size: number;
}) {
  const spec = documentSpec(input.document);
  if (!spec) return "That document type is not accepted.";

  const contentType = contentTypeFor(input.contentType, input.filename);
  if (!contentType || !spec.accept.includes(contentType)) {
    return `${spec.label} must be ${spec.formats}.`;
  }

  if (!Number.isFinite(input.size) || input.size <= 0) return "The file is empty.";
  if (input.size > spec.maxMB * 1024 * 1024) {
    return `${spec.label} must be no larger than ${spec.maxMB} MB.`;
  }

  return null;
}

export function matchesMagicBytes(contentType: string, bytes: Uint8Array) {
  if (contentType === "application/pdf") {
    return bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  return false;
}

export function safeFilename(filename: string) {
  return filename.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "document";
}
