import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ doctorId: string }> }
) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { doctorId } = await params;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Fetch all appointments for the doctor today
    const appointments = await db.appointment.findMany({
      where: {
        doctorId,
        slot: {
          date: { gte: today, lt: tomorrow },
        },
        status: { in: ["CONFIRMED", "IN_PROGRESS", "COMPLETED"] },
      },
      include: {
        slot: true,
        patient: { select: { id: true, name: true, phone: true } },
      },
      orderBy: [
        { slot: { date: "asc" } },
        { slot: { startTime: "asc" } },
      ],
    });

    // Find current active appointment
    const currentAppointment = appointments.find((a) => a.status === "IN_PROGRESS");
    
    // Find upcoming appointments
    const waitingList = appointments.filter((a) => a.status === "CONFIRMED");
    
    // Determine the position of the currently logged in patient
    let patientPosition = -1;
    if (authUser.role === "PATIENT") {
      patientPosition = waitingList.findIndex((a) => a.patientId === authUser.userId);
    }

    return NextResponse.json({
      data: {
        currentAppointment: currentAppointment ? {
          id: currentAppointment.id,
          startTime: currentAppointment.slot.startTime,
          status: currentAppointment.status,
        } : null,
        waitingCount: waitingList.length,
        patientPosition: patientPosition !== -1 ? patientPosition + 1 : null, // 1-indexed
        waitingList: authUser.role === "DOCTOR" ? waitingList.map(a => ({
          id: a.id,
          patientName: a.patient.name,
          startTime: a.slot.startTime,
        })) : undefined, // Hide names from patients
      },
    });
  } catch (error) {
    console.error("[GET /api/queue/[doctorId]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
