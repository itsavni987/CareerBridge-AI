import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import path from "path";
import { mkdir, writeFile, unlink } from "fs/promises";
import { eq, desc } from "drizzle-orm";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
import { db } from "@/app/db";
import { fileAssets, resumes, resumeVersions } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "candidate") {
      return NextResponse.json({ error: "Candidate access required" }, { status: 403 });
    }

    const rows = await db
      .select({
        id: resumes.id,
        title: resumes.title,
        isPrimary: resumes.isPrimary,
        createdAt: resumes.createdAt,
        extractedText: resumeVersions.extractedText,
      })
      .from(resumes)
      .leftJoin(resumeVersions, eq(resumes.id, resumeVersions.resumeId))
      .where(eq(resumes.candidateId, session.id))
      .orderBy(desc(resumes.createdAt));

    return NextResponse.json({ resumes: rows });
  } catch (error) {
    console.error("Resume list error:", error);
    return NextResponse.json({ error: "Could not load resumes" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let savedPath = "";

  try {
    const session = await getSession();
    if (!session || session.role !== "candidate") {
      return NextResponse.json({ error: "Candidate access required" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("resume");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select a resume file" }, { status: 400 });
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File must be between 1 byte and 5 MB" }, { status: 400 });
    }

    const extension = path.extname(file.name).toLowerCase();
    if (![".pdf", ".docx"].includes(extension)) {
      return NextResponse.json({ error: "Only PDF and DOCX files are supported" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let extractedText = "";

    if (extension === ".pdf") {
      const parsed = await pdfParse(buffer);
      extractedText = parsed.text;
    } else {
      const parsed = await mammoth.extractRawText({ buffer });
      extractedText = parsed.value;
    }

    extractedText = extractedText.trim();
    if (!extractedText) {
      return NextResponse.json({ error: "No readable text found in this file" }, { status: 400 });
    }

    const folder = path.join(process.cwd(), "uploads", "resumes");
    await mkdir(folder, { recursive: true });

    const storedName = `${randomUUID()}${extension}`;
    savedPath = path.join(folder, storedName);
    await writeFile(savedPath, buffer);

    const [asset] = await db.insert(fileAssets).values({
      ownerId: session.id,
      fileName: path.basename(file.name),
      fileUrl: `uploads/resumes/${storedName}`,
      mimeType: file.type || "application/octet-stream",
      fileSize: file.size,
    }).returning({ id: fileAssets.id });

    await db.update(resumes)
      .set({ isPrimary: false })
      .where(eq(resumes.candidateId, session.id));

    const [resume] = await db.insert(resumes).values({
      candidateId: session.id,
      fileAssetId: asset.id,
      title: path.basename(file.name),
      isPrimary: true,
    }).returning({ id: resumes.id });

    await db.insert(resumeVersions).values({
      resumeId: resume.id,
      versionNumber: 1,
      extractedText,
    });

    return NextResponse.json({
      message: "Resume uploaded and text extracted successfully",
      resumeId: resume.id,
      extractedCharacters: extractedText.length,
    }, { status: 201 });

  } catch (error) {
    if (savedPath) {
      try { await unlink(savedPath); } catch {}
    }
    console.error("Resume upload error:", error);
    return NextResponse.json({ error: "Resume upload failed. Please try again." }, { status: 500 });
  }
}

