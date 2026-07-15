import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";

const UploadSlotSchema = z.object({
  date: z.string(), // "YYYY-MM-DD"
  startTime: z.string(), // "HH:MM"
  endTime: z.string(), // "HH:MM"
  duration: z.number(), // minutes
  doctorId: z.string().optional(), // Used by hospital admins
});

const UploadSlotsArraySchema = z.array(UploadSlotSchema);

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({
      where: { id: authUser.userId },
      include: { doctorProfile: true, hospitalProfile: true },
    });

    if (!user || (user.role !== "DOCTOR" && user.role !== "HOSPITAL")) {
      return NextResponse.json({ error: "Unauthorized role" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = UploadSlotsArraySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid slot format in uploaded data" }, { status: 400 });
    }

    const slots = parsed.data;
    if (slots.length === 0) {
      return NextResponse.json({ error: "No valid slots found" }, { status: 400 });
    }

    let doctorId = user.doctorProfile?.id;
    
    // If HOSPITAL, the client MUST provide a doctorId in the first slot
    if (user.role === "HOSPITAL") {
       const requestedDoctorId = slots[0].doctorId;
       if (!requestedDoctorId) return NextResponse.json({ error: "doctorId required for hospital uploads" }, { status: 400 });
       
       const doctor = await db.doctorProfile.findUnique({ where: { id: requestedDoctorId }});
       if (!doctor || doctor.hospitalId !== user.hospitalProfile?.id) {
          return NextResponse.json({ error: "Doctor does not belong to your hospital" }, { status: 403 });
       }
       doctorId = doctor.id;
    }

    if (!doctorId) return NextResponse.json({ error: "Doctor target not found" }, { status: 400 });

    // Insert slots in bulk
    const insertData = slots.map((s) => ({
      doctorId,
      date: new Date(s.date),
      startTime: s.startTime,
      endTime: s.endTime,
      duration: s.duration,
      isAvailable: true,
      isBlocked: false,
    }));

    const result = await db.doctorSlot.createMany({
      data: insertData,
      skipDuplicates: true,
    });

    return NextResponse.json({ 
      success: true, 
      message: `Successfully uploaded ${result.count} slots.`,
      count: result.count
    });
  } catch (error) {
    console.error("[POST /api/slots/upload]", error);
    return NextResponse.json({ error: "Failed to upload slots" }, { status: 500 });
  }
}
