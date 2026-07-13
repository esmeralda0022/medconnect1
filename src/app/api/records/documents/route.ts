import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUserFromRequest } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const documents = await db.healthDocument.findMany({
      where: { patientId: authUser.userId },
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ data: documents });
  } catch (error) {
    console.error("[GET /api/records/documents]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUserFromRequest(request);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string;
    const type = formData.get("type") as string;
    const date = formData.get("date") as string;
    const notes = formData.get("notes") as string | null;

    if (!file || !title || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Save the file locally
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split('.').pop() || "pdf";
    const filename = `${uuidv4()}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (e) {}

    await writeFile(path.join(uploadDir, filename), buffer);
    const fileUrl = `/uploads/${filename}`;

    const document = await db.healthDocument.create({
      data: {
        patientId: authUser.userId,
        title,
        type,
        fileUrl,
        date: date ? new Date(date) : new Date(),
        notes,
      },
    });

    return NextResponse.json({ data: document });
  } catch (error) {
    console.error("[POST /api/records/documents]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
