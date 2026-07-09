import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";
import SlotManager from "@/components/doctors/SlotManager";

export default async function DoctorSlotsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("mc_token")?.value;
  const authUser = token ? verifyToken(token) : null;

  if (!authUser) redirect("/login/doctor");
  if (authUser.role !== "DOCTOR") redirect("/login/doctor");

  const user = await db.user.findUnique({
    where: { id: authUser.userId },
    include: { doctorProfile: true },
  });

  if (!user?.doctorProfile) redirect("/dashboard/doctor/onboarding");

  return <SlotManager doctorId={user.doctorProfile.id} />;
}
