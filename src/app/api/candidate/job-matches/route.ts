import { NextRequest, NextResponse } from "next/server";
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/app/db";
import { resumes, resumeVersions, jobs, companies, jobMatches, skillGapAnalyses } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "candidate") {
      return NextResponse.json({ error: "Candidate access required" }, { status: 403 });
    }

    const candidateResumes = await db
      .select({ id: resumes.id, title: resumes.title })
      .from(resumes)
      .where(eq(resumes.candidateId, session.id));

    const availableJobs = await db
      .select({
        id: jobs.id,
        title: jobs.title,
        description: jobs.description,
        location: jobs.location,
        jobType: jobs.jobType,
        experienceLevel: jobs.experienceLevel,
        companyName: companies.name,
      })
      .from(jobs)
      .innerJoin(companies, eq(jobs.companyId, companies.id))
      .where(eq(jobs.status, "published"))
      .orderBy(desc(jobs.createdAt));

    const previousMatches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.candidateId, session.id));

    return NextResponse.json({
      resumes: candidateResumes,
      jobs: availableJobs,
      matches: previousMatches,
    });
  } catch (error) {
    console.error("Job matches GET error:", error);
    return NextResponse.json({ error: "Could not load job matches" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "candidate") {
      return NextResponse.json({ error: "Candidate access required" }, { status: 403 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is missing" }, { status: 500 });
    }

    const body = await request.json();
    const { resumeId, jobId } = body;

    if (typeof resumeId !== "string" || typeof jobId !== "string") {
      return NextResponse.json({ error: "Resume and job are required" }, { status: 400 });
    }

    const [resume] = await db
      .select({
        id: resumes.id,
        title: resumes.title,
        extractedText: resumeVersions.extractedText,
      })
      .from(resumes)
      .innerJoin(resumeVersions, eq(resumes.id, resumeVersions.resumeId))
      .where(and(eq(resumes.id, resumeId), eq(resumes.candidateId, session.id)))
      .orderBy(desc(resumeVersions.versionNumber))
      .limit(1);

    if (!resume?.extractedText?.trim()) {
      return NextResponse.json({ error: "Your resume was not found or has no extracted text" }, { status: 404 });
    }

    const [job] = await db
      .select({
        id: jobs.id,
        title: jobs.title,
        description: jobs.description,
        experienceLevel: jobs.experienceLevel,
        jobType: jobs.jobType,
        companyName: companies.name,
      })
      .from(jobs)
      .innerJoin(companies, eq(jobs.companyId, companies.id))
      .where(and(eq(jobs.id, jobId), eq(jobs.status, "published")))
      .limit(1);

    if (!job) {
      return NextResponse.json({ error: "Published job not found" }, { status: 404 });
    }

    const prompt = `
You are an honest technical recruiter and career coach.
Compare the candidate resume with the job description.
Return ONLY valid JSON:
{
  "score": 0,
  "matchedSkills": ["skills clearly supported by resume and relevant to job"],
  "missingSkills": ["important job skills not clearly shown in resume"],
  "explanation": "clear short explanation of the alignment score",
  "recommendations": ["specific practical actions to improve fit"],
  "learningRoadmap": ["short ordered learning steps"]
}
Score is an alignment score from 0 to 100, NOT probability of getting hired.
Only count a skill as matched when the resume provides evidence.
Do not invent candidate skills, qualifications or experience.
Keep missingSkills focused on requirements in this job.
Resume:
${resume.extractedText.slice(0, 14000)}
Job title: ${job.title}
Company: ${job.companyName}
Experience level: ${job.experienceLevel || "Not specified"}
Job type: ${job.jobType || "Not specified"}
Job description:
${job.description.slice(0, 8000)}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 1800 },
        }),
        signal: AbortSignal.timeout(90000),
      }
    );

    const result = await response.json();
    if (!response.ok) {
      console.error("Gemini matching error:", response.status, result);
      return NextResponse.json({ error: result?.error?.message || "AI matching failed" }, { status: 502 });
    }

    const generated = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "").join("").trim();

    if (!generated) {
      return NextResponse.json({ error: "AI returned an empty response" }, { status: 502 });
    }

    const cleaned = generated.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const analysis = JSON.parse(cleaned);

    if (typeof analysis.score !== "number" || !Number.isFinite(analysis.score) || analysis.score < 0 || analysis.score > 100) {
      return NextResponse.json({ error: "AI returned an invalid score" }, { status: 502 });
    }

    for (const key of ["matchedSkills", "missingSkills", "recommendations", "learningRoadmap"]) {
      if (!Array.isArray(analysis[key])) analysis[key] = [];
    }
    if (typeof analysis.explanation !== "string") analysis.explanation = "";

    await db.insert(jobMatches).values({
      candidateId: session.id,
      jobId: job.id,
      score: String(analysis.score),
      explanation: analysis,
    }).onConflictDoUpdate({
      target: [jobMatches.candidateId, jobMatches.jobId],
      set: { score: String(analysis.score), explanation: analysis, createdAt: new Date() },
    });

    await db.insert(skillGapAnalyses).values({
      candidateId: session.id,
      jobId: job.id,
      currentSkills: analysis.matchedSkills,
      missingSkills: analysis.missingSkills,
      recommendations: {
        actions: analysis.recommendations,
        learningRoadmap: analysis.learningRoadmap,
      },
    });

    return NextResponse.json({ message: "AI job matching completed", job, analysis });
  } catch (error) {
    console.error("AI job matching error:", error);
    return NextResponse.json({
      error: error instanceof Error && error.name === "TimeoutError"
        ? "AI request timed out. Please try again."
        : "Could not complete AI matching. Please try again.",
    }, { status: 500 });
  }
}
