import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateEmbedding, getDoctorSearchString } from "@/lib/embeddings";

const SEED_ALLOWED = process.env.NODE_ENV !== "production";

export async function POST(request: NextRequest) {
  if (!SEED_ALLOWED) {
    return NextResponse.json(
      { error: "Seed disabled in production", code: "FORBIDDEN" },
      { status: 403 }
    );
  }

  try {
    // Clean slate
    await db.appointment.deleteMany();
    await db.doctorSlot.deleteMany();
    await db.review.deleteMany();
    await db.doctorProfile.deleteMany();
    await db.patientProfile.deleteMany();
    await db.hospitalProfile.deleteMany();
    await db.user.deleteMany();

    const specializations = [
      ["Cardiologist"],
      ["Dermatologist"],
      ["Neurologist"],
      ["Pediatrician"],
      ["Orthopedist"],
      ["General Physician"],
      ["ENT Specialist"],
      ["Ophthalmologist"],
      ["Psychiatrist"],
      ["Gynecologist"],
    ];

    const cities = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad"];

    // Create 10 doctors
    const doctors = await Promise.all(
      specializations.map(async (specs, i) => {
        const user = await db.user.create({
          data: {
            supabaseId: `seed-doctor-${i}`,
            name: `Dr. ${["Priya Sharma", "Rahul Verma", "Anjali Patel", "Suresh Kumar", "Meera Nair", "Vikram Singh", "Divya Reddy", "Arjun Mehta", "Pooja Iyer", "Karan Joshi"][i]}`,
            email: `doctor${i}@medconnect.dev`,
            role: "DOCTOR",
            isVerified: true,
          },
        });

        const doctor = await db.doctorProfile.create({
          data: {
            userId: user.id,
            specializations: JSON.stringify(specs),
            qualifications: JSON.stringify(["MBBS", "MD"]),
            experience: 5 + i * 2,
            consultationFee: 300 + i * 100,
            city: cities[i % cities.length],
            rating: parseFloat((3.8 + Math.random() * 1.2).toFixed(1)),
            totalReviews: 10 + i * 15,
            isVerified: true,
            about: `Experienced ${specs[0]} with ${5 + i * 2} years of practice. Specialized in advanced medical care and patient wellness.`,
            languages: JSON.stringify(["English", "Hindi"]),
          },
        });

        // Sprint 3: Generate and store embedding (Postgres ONLY)
        if (process.env.DB_PROVIDER !== "sqlite") {
          try {
            const searchString = getDoctorSearchString({
              name: user.name,
              specializations: specs,
              qualifications: ["MBBS", "MD"],
              experience: doctor.experience,
              about: doctor.about,
              city: doctor.city,
            });

            const vector = await generateEmbedding(searchString);
            
            // Store vector using raw SQL for pgvector
            await db.$executeRawUnsafe(
              `UPDATE "DoctorProfile" SET "embedding" = $1::vector WHERE "id" = $2`,
              `[${vector.join(",")}]`,
              doctor.id
            );
          } catch (embedError) {
            console.warn(`[Seed] Could not generate embedding for doctor ${i}:`, embedError);
          }
        }


        // Create 5 available slots for tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const times = ["09:00", "09:30", "10:00", "10:30", "11:00"];
        await Promise.all(
          times.map((time, j) => {
            const [h, m] = time.split(":").map(Number);
            const endH = m === 30 ? h + 1 : h;
            const endM = m === 30 ? 0 : 30;

            return db.doctorSlot.create({
              data: {
                doctorId: doctor.id,
                date: tomorrow,
                startTime: time,
                endTime: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`,
                isAvailable: true,
              },
            });
          })
        );

        return doctor;
      })
    );

    // Create 5 patients
    const patients = await Promise.all(
      ["Amit Gupta", "Sneha Roy", "Rajesh Kumar", "Preethi Menon", "Akash Shah"].map(
        async (name, i) => {
          const user = await db.user.create({
            data: {
              supabaseId: `seed-patient-${i}`,
              name,
              email: `patient${i}@medconnect.dev`,
              phone: `+9190000${String(i).padStart(5, "0")}`,
              role: "PATIENT",
            },
          });

          await db.patientProfile.create({
            data: {
              userId: user.id,
              city: cities[i % cities.length],
            },
          });

          return user;
        }
      )
    );

    return NextResponse.json({
      data: {
        message: "Database seeded successfully",
        counts: {
          doctors: doctors.length,
          patients: patients.length,
          slots: doctors.length * 5,
        },
      },
    });
  } catch (error) {
    console.error("[POST /api/seed]", error);
    return NextResponse.json(
      { error: "Seed failed", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
