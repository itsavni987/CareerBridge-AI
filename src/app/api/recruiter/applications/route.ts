import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { applications, jobs, users, applicationEvents } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Please login" }, { status: 401 });
    if (session.role !== "recruiter" && session.role !== "admin") return NextResponse.json({ error: "Recruiter access required" }, { status: 403 });

    const data = await db.select({
      id: applications.id,
      status: applications.status,
      coverLetter: applications.coverLetter,
      appliedAt: applications.appliedAt,
      candidateId: users.id,
      candidateName: users.name,
      candidateEmail: users.email,
      jobId: jobs.id,
      jobTitle: jobs.title,
    })
    .from(applications)
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .innerJoin(users, eq(applications.candidateId, users.id))
    .where(eq(jobs.createdBy, session.id))
    .orderBy(desc(applications.appliedAt));

    return NextResponse.json({ applications: data });
  } catch (error) {
    console.error("Recruiter applications error:", error);
    return NextResponse.json({ error: "Unable to load applicants" }, { status: 500 });
  }
}

