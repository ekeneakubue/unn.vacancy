import { getCurrentStaff } from "@/lib/auth/staff";
import { getR2Config } from "@/lib/storage/config";

export async function POST() {
  if (!(await getCurrentStaff())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  if (!getR2Config()) {
    return Response.json({ error: "File storage is not connected." }, { status: 503 });
  }

  return Response.json(
    { error: "Applicant documents cannot be opened yet." },
    { status: 503 },
  );
}
