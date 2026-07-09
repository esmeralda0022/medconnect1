import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("mc_token")?.value;
  const user = token ? verifyToken(token) : null;

  if (!user) redirect("/login");

  const roleRedirects: Record<string, string> = {
    PATIENT:    "/dashboard/patient",
    DOCTOR:     "/dashboard/doctor",
    HOSPITAL:   "/dashboard/hospital",
    ADMIN:      "/dashboard/admin",
    SUPER_ADMIN:"/dashboard/admin",
    AUDITOR:    "/dashboard/auditor",
    MARKETING:  "/dashboard/patient",
  };
  redirect(roleRedirects[user.role] ?? "/dashboard/patient");
}
