/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const specs = searchParams.get("specializations");
    const city = searchParams.get("city");
    const q = searchParams.get("q");
    const maxFee = searchParams.get("maxFee");
    const minExp = searchParams.get("minExperience");

    const where: any = { isVerified: true, isAvailable: true };

    if (city) where.city = { contains: city, mode: "insensitive" };
    if (maxFee) where.consultationFee = { lte: parseFloat(maxFee) };
    if (minExp) where.experience = { gte: parseInt(minExp, 10) };

    if (specs || q) {
      const term = specs || q || "";
      where.OR = [
        { about: { contains: term, mode: "insensitive" } },
        { user: { name: { contains: term, mode: "insensitive" } } },
      ];
    }

    const doctors = await db.doctorProfile.findMany({
      where,
      include: { user: { select: { name: true, avatar: true } } },
      orderBy: [{ rating: "desc" }, { experience: "desc" }],
      take: 20,
    });

    return NextResponse.json({
      data: doctors.map((d) => ({
        id: d.id,
        name: d.user.name,
        avatar: d.user.avatar,
        specializations: d.specializations as string[],
        experience: d.experience,
        rating: d.rating,
        consultationFee: d.consultationFee,
        city: d.city,
        isVerified: d.isVerified,
      })),
    });
  } catch (error) {
    console.error("[GET /api/doctors/search]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
