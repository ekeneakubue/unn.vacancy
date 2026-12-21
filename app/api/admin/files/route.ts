import { getR2Config } from "@/lib/storage/config";

export async function POST() {
  if (!getR2Config()) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }

  // Staff sign-in is not connected, so applicant documents stay private.
  return Response.json(
    { error: "Staff sign-in is not connected. Applicant documents cannot be opened yet." },
    { status: 503 },
  );
}
