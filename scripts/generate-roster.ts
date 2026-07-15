const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function generateRoster() {
  console.log("Generating duty roster for the next 7 days...");

  try {
    const doctors = await prisma.doctorProfile.findMany({
      where: { isVerified: true, isAvailable: true }
    });

    if (doctors.length === 0) {
      console.log("No verified and available doctors found.");
      return;
    }

    console.log(`Found ${doctors.length} active doctors. Generating slots...`);

    const slotsToCreate = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() + dayOffset);
      
      // Skip Sundays (0)
      if (currentDate.getDay() === 0) continue;

      for (const doctor of doctors) {
        // Generate slots from 09:00 to 17:00 (30 mins each)
        for (let hour = 9; hour < 17; hour++) {
          // Lunch break at 13:00 (1 PM)
          if (hour === 13) continue;

          for (let min of [0, 30]) {
            const startHourStr = hour.toString().padStart(2, '0');
            const startMinStr = min.toString().padStart(2, '0');
            const startTime = `${startHourStr}:${startMinStr}`;

            let endHour = hour;
            let endMin = min + 30;
            if (endMin >= 60) {
              endHour += 1;
              endMin -= 60;
            }

            const endHourStr = endHour.toString().padStart(2, '0');
            const endMinStr = endMin.toString().padStart(2, '0');
            const endTime = `${endHourStr}:${endMinStr}`;

            slotsToCreate.push({
              doctorId: doctor.id,
              date: currentDate,
              startTime,
              endTime,
              duration: 30,
              isAvailable: true,
              isBlocked: false,
            });
          }
        }
      }
    }

    if (slotsToCreate.length > 0) {
      const result = await prisma.doctorSlot.createMany({
        data: slotsToCreate,
        skipDuplicates: true
      });
      console.log(`Successfully generated ${result.count} slots for the next 7 days.`);
    } else {
      console.log("No slots to generate (maybe it's only Sunday).");
    }

  } catch (error) {
    console.error("Error generating roster:", error);
  } finally {
    await prisma.$disconnect();
  }
}

generateRoster();
