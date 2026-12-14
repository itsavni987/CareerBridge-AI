import { NextRequest, NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/app/db";
import { resumes, resumeVersions, aiAnalyses } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || session.role !== "candidate") {
      return NextResponse.json({ error: "Candidate access required" }, { status: 403 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is missing. Check .env.local and restart the server." }, { status: 500 });
    }

    const body = await request.json();
    const resumeId = body.resumeId;

    if (!resumeId || typeof resumeId !== "string") {
      return NextResponse.json({ error: "Resume ID is required" }, { status: 400 });
    }

    const [resume] = await db
      .select({
        id: resumes.id,
        title: resumes.title,
        extractedText: resumeVersions.extractedText,
      })
      .from(resumes)
      .innerJoin(resumeVersions, eq(resumes.id, resumeVersions.resumeId))
      .where(eq(resumes.id, resumeId))
      .orderBy(desc(resumeVersions.versionNumber))
      .limit(1);

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    if (!resume.extractedText?.trim()) {
      return NextResponse.json({ error: "No extracted resume text found" }, { status: 400 });
    }

    const prompt = `
You are a professional resume reviewer. Analyze the following resume honestly.

Return ONLY valid JSON with these fields:
{
  "score": number,
  "summary": "short summary",
  "skills": ["skills explicitly found in resume"],
  "strengths": ["specific strengths supported by resume"],
  "weaknesses": ["specific gaps or unclear areas"],
  "suggestions": ["practical improvements"],
  "sectionsFound": ["resume sections actually found"]
}

Scoring rubric:
- Skills and technical relevance: 25 points
- Projects and practical evidence: 25 points
- Education and experience clarity: 20 points
- Achievements and measurable impact: 15 points
- Structure and readability based on extracted text: 15 points

Score must be an integer from 0 to 100.
Do not invent experience, skills, projects, achievements or qualifications.
Do not assume missing information is absent from the original PDF if extraction may have missed it.
If information is unclear, say so.
This is a general resume completeness score, NOT a job-specific hiring prediction.

Resume text:
${resume.extractedText.slice(0, 18000)}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 1800,
          },
        }),
        signal: AbortSignal.timeout(90000),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", response.status, result);
      return NextResponse.json({
        error: result?.error?.message || `Gemini API request failed (${response.status})`,
      }, { status: 502 });
    }

    const generatedText = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!generatedText) {
      return NextResponse.json({ error: "Gemini returned an empty response. Please try again." }, { status: 502 });
    }

    const cleaned = generatedText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    let analysis;
    try {
      analysis = JSON.parse(cleaned);
    } catch {
      console.error("Gemini returned invalid JSON:", generatedText);
      return NextResponse.json({ error: "AI returned an unreadable result. Please try again." }, { status: 502 });
    }

    if (
      typeof analysis.score !== "number" ||
      !Number.isFinite(analysis.score) ||
      analysis.score < 0 ||
      analysis.score > 100
    ) {
      return NextResponse.json({ error: "AI returned an invalid score. Please retry." }, { status: 502 });
    }

    for (const field of ["skills", "strengths", "weaknesses", "suggestions", "sectionsFound"]) {
      if (!Array.isArray(analysis[field])) analysis[field] = [];
    }

    if (typeof analysis.summary !== "string") analysis.summary = "";

    await db.insert(aiAnalyses).values({
      candidateId: session.id,
      resumeId: resume.id,
      analysisType: "resume_review",
      result: analysis,
      provider: "Google Gemini",
      model: "gemini-3.5-flash-lite",
      promptVersion: "v1",
    });

    return NextResponse.json({
      message: "AI resume analysis completed",
      analysis,
    });
  } catch (error) {
    console.error("Resume analysis error:", error);
    return NextResponse.json({
      error: error instanceof Error && error.name === "TimeoutError"
        ? "AI request timed out. Please try again."
        : "Could not analyze resume. Please try again.",
    }, { status: 500 });
  }
}

