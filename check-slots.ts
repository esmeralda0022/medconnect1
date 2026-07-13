import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function main() {
  const slots = await db.doctorSlot.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  console.log("Recent 5 slots:");
  console.log(slots);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  console.log("\nToday:", today.toISOString());

  const docs = await db.doctorProfile.findMany({
    include: {
      user: true,
      slots: {
        where: { isAvailable: true, isBlocked: false, date: { gte: today } }
      }
    },
    take: 1
  });
  console.log("\nAPI Query Result:", JSON.stringify(docs[0]?.slots, null, 2));
}
main().finally(() => db.$disconnect());
