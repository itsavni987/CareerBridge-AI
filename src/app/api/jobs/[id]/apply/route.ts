import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { applications, jobs, notifications, users } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Please login first." }, { status: 401 });
    }

    if (session.role !== "candidate") {
      return NextResponse.json({ error: "Only candidate accounts can apply." }, { status: 403 });
    }

    const { id } = await context.params;

    const [job] = await db.select({
      id: jobs.id,
      title: jobs.title,
      createdBy: jobs.createdBy,
    }).from(jobs).where(and(eq(jobs.id, id), eq(jobs.status, "published")));

    if (!job) {
      return NextResponse.json({ error: "This job is not available." }, { status: 404 });
    }

    const [existing] = await db.select({ id: applications.id })
      .from(applications)
      .where(and(
        eq(applications.jobId, id),
        eq(applications.candidateId, session.id)
      ));

    if (existing) {
      return NextResponse.json({ error: "You have already applied for this job." }, { status: 409 });
    }

    const body = await request.json().catch(() => ({}));
    const coverLetter = typeof body.coverLetter === "string"
      ? body.coverLetter.trim().slice(0, 5000)
      : "";

    const [created] = await db.insert(applications).values({
      jobId: id,
      candidateId: session.id,
      coverLetter: coverLetter || null,
    }).returning({ id: applications.id });

    const [candidate] = await db.select({ name: users.name })
      .from(users)
      .where(eq(users.id, session.id));

    await db.insert(notifications).values({
      userId: job.createdBy,
      title: "New Job Application",
      message: `${candidate?.name || "A candidate"} applied for ${job.title}.`,
      link: "/recruiter/applications",
    });

    return NextResponse.json({
      message: "Application submitted successfully!",
      application: created
    }, { status: 201 });

  } catch (error) {
    console.error("Apply job error:", error);
    return NextResponse.json({ error: "Unable to submit application. Please try again." }, { status: 500 });
  }
}
