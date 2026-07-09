import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const SEED_ALLOWED = process.env.NODE_ENV !== "production";

export async function POST(_request: NextRequest) {
  if (!SEED_ALLOWED) {
    return NextResponse.json({ error: "Seed disabled in production" }, { status: 403 });
  }

  try {
    await db.auditLog.deleteMany();
    await db.review.deleteMany();
    await db.medicalRecord.deleteMany();
    await db.appointment.deleteMany();
    await db.doctorSlot.deleteMany();
    await db.doctorProfile.deleteMany();
    await db.patientProfile.deleteMany();
    await db.hospitalProfile.deleteMany();
    await db.user.deleteMany();

    const specializations = [
      ["Cardiologist"], ["Dermatologist"], ["Neurologist"], ["Pediatrician"],
      ["Orthopedist"], ["General Physician"], ["ENT Specialist"],
      ["Ophthalmologist"], ["Psychiatrist"], ["Gynecologist"],
    ];
    const cities = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad"];
    const doctorNames = ["Priya Sharma", "Rahul Verma", "Anjali Patel", "Suresh Kumar",
      "Meera Nair", "Vikram Singh", "Divya Reddy", "Arjun Mehta", "Pooja Iyer", "Karan Joshi"];

    const doctors = await Promise.all(
      specializations.map(async (specs, i) => {
        const user = await db.user.create({
          data: {
            supabaseId: `seed-doctor-${i}-${Date.now()}`,
            name: `Dr. ${doctorNames[i]}`,
            email: `doctor${i}@medconnect.dev`,
            role: "DOCTOR",
            isVerified: true,
          },
        });

        const doctor = await db.doctorProfile.create({
          data: {
            userId: user.id,
            specializations: specs,
            qualifications: ["MBBS", "MD"],
            experience: 5 + i * 2,
            consultationFee: 300 + i * 100,
            city: cities[i % cities.length],
            rating: parseFloat((3.8 + Math.random() * 1.2).toFixed(1)),
            totalReviews: 10 + i * 15,
            isVerified: true,
            about: `Experienced ${specs[0]} with ${5 + i * 2} years of practice.`,
            languages: ["English", "Hindi"],
          },
        });

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const times = [["09:00","09:30"], ["09:30","10:00"], ["10:00","10:30"], ["10:30","11:00"], ["11:00","11:30"]];
        await db.doctorSlot.createMany({
          data: times.map(([start, end]) => ({
            doctorId: doctor.id, date: tomorrow,
            startTime: start, endTime: end, isAvailable: true,
          })),
        });

        return doctor;
      })
    );

    const patients = await Promise.all(
      ["Amit Gupta", "Sneha Roy", "Rajesh Kumar", "Preethi Menon", "Akash Shah"].map(
        async (name, i) => {
          const user = await db.user.create({
            data: {
              supabaseId: `seed-patient-${i}-${Date.now()}`,
              name, email: `patient${i}@medconnect.dev`,
              phone: `+919000${String(i).padStart(6, "0")}`, role: "PATIENT",
            },
          });
          await db.patientProfile.create({ data: { userId: user.id, city: cities[i % cities.length] } });
          return user;
        }
      )
    );

    return NextResponse.json({
      data: { message: "Database seeded successfully", doctors: doctors.length, patients: patients.length },
    });
  } catch (error) {
    console.error("[POST /api/seed]", error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
