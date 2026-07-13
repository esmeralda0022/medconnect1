import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const SearchSchema = z.object({
  search: z.string().optional(),
  specialization: z.string().optional(),
  city: z.string().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxFee: z.coerce.number().min(0).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = SearchSchema.safeParse(Object.fromEntries(searchParams));

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid query params" }, { status: 400 });
    }

    const { search, specialization, city, minRating, maxFee, page, limit } = parsed.data;

    const where: any = {
      isVerified: true,
      isAvailable: true,
      ...(city && { city: { contains: city, mode: "insensitive" } }),
      ...(minRating !== undefined && { rating: { gte: minRating } }),
      ...(maxFee !== undefined && { consultationFee: { lte: maxFee } }),
    };

    // Postgres JSON array search using string_to_array / array_contains or ILIKE on cast
    // Using Prisma's string_contains on JSON cast is not supported natively — use raw filter
    const specFilter = specialization || search;
    if (specFilter) {
      where.OR = [
        { user: { name: { contains: specFilter, mode: "insensitive" } } },
        { about: { contains: specFilter, mode: "insensitive" } },
        { city: { contains: specFilter, mode: "insensitive" } },
      ];
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [doctors, total] = await Promise.all([
      db.doctorProfile.findMany({
        where,
        include: {
          user: { select: { name: true, avatar: true } },
          slots: {
            where: { isAvailable: true, isBlocked: false, date: { gte: today } },
            orderBy: [{ date: "asc" }, { startTime: "asc" }],
            take: 1,
          },
        },
        orderBy: [{ rating: "desc" }, { totalReviews: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.doctorProfile.count({ where }),
    ]);

    const items = doctors.map((d) => ({
      id: d.id,
      name: d.user.name,
      avatar: d.user.avatar,
      specializations: d.specializations as string[],
      qualifications: d.qualifications as string[],
      experience: d.experience,
      rating: d.rating,
      totalReviews: d.totalReviews,
      consultationFee: d.consultationFee,
      city: d.city,
      isVerified: d.isVerified,
      nextSlot: d.slots[0] ? {
        id: d.slots[0].id,
        date: d.slots[0].date.toISOString(),
        startTime: d.slots[0].startTime,
        endTime: d.slots[0].endTime,
      } : null,
    }));

    return NextResponse.json({
      data: { items, total, page, totalPages: Math.ceil(total / limit), hasNext: page * limit < total },
    });
  } catch (error) {
    console.error("[GET /api/doctors]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
