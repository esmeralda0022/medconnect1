import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateEmbedding } from "@/lib/embeddings";
import { computeCompositeScore, normalizeCosineSimilarity } from "@/lib/ranking";
import { db } from "@/lib/db";

const SearchSchema = z.object({
  search: z.string().optional(),
  specialization: z.string().optional(),
  city: z.string().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxFee: z.coerce.number().min(0).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  mode: z.enum(["semantic", "text"]).default("semantic"),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = SearchSchema.safeParse(Object.fromEntries(searchParams));

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query params", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { search, specialization, city, minRating, maxFee, page, limit, mode } =
      parsed.data;

    const query = search || specialization;

    // ─── Semantic Mode (Disabled for SQLite fallack) ──────────────────────────
    // In Sprint 3+ with PostgreSQL/pgvector, this will be enabled.
    // For now, we skip and use the standard search below.


    // ─── Standard Search Fallback ────────────────────────────────────────────
    const where = {
      isVerified: true,
      isAvailable: true,
      ...(city && { city: { contains: city, mode: "insensitive" as const } }),
      ...(minRating !== undefined && { rating: { gte: minRating } }),
      ...(maxFee !== undefined && { consultationFee: { lte: maxFee } }),
      ...(specialization && {
        specializations: { contains: specialization, mode: "insensitive" as const },
      }),
      ...(search && {
        OR: [
          { specializations: { contains: search, mode: "insensitive" as const } },
          { user: { name: { contains: search, mode: "insensitive" as const } } },
          { about: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [doctors, total] = await Promise.all([
      db.doctorProfile.findMany({
        where,
        include: {
          user: { select: { name: true, avatar: true } },
          slots: {
            where: { isAvailable: true, isBlocked: false, date: { gte: new Date() } },
            orderBy: { date: "asc" },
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
      specializations: JSON.parse(d.specializations || "[]"),
      qualifications: JSON.parse(d.qualifications || "[]"),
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
      data: {
        items,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        mode: "text"
      },
    });
  } catch (error) {
    console.error("[GET /api/doctors]", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
