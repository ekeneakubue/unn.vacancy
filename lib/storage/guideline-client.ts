const MAX_BYTES = 10 * 1024 * 1024;

export function guidelineFileProblem(file: File) {
  const name = file.name.toLowerCase();
  if (file.type && file.type !== "application/pdf" && !name.endsWith(".pdf")) {
    return "The guideline must be a PDF file.";
  }
  if (!name.endsWith(".pdf") && file.type !== "application/pdf") {
    return "The guideline must be a PDF file.";
  }
  if (file.size <= 0) return "The file is empty.";
  if (file.size > MAX_BYTES) return "The guideline PDF must be no larger than 10 MB.";
  return null;
}

export async function uploadVacancyGuideline(slug: string, file: File) {
  const problem = guidelineFileProblem(file);
  if (problem) throw new Error(problem);

  const body = new FormData();
  body.set("slug", slug);
  body.set("file", file);

  const response = await fetch("/api/admin/vacancies/guidelines", {
    method: "POST",
    body,
  });
  const data = (await response.json().catch(() => null)) as
    | { key?: string; name?: string; error?: string }
    | null;
  if (!response.ok || !data?.key || !data.name) {
    throw new Error(data?.error || "The guideline PDF could not be stored.");
  }
  return { key: data.key, name: data.name };
}
