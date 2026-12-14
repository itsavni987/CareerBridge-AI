import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { applications, jobs, companies } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Please login first." }, { status: 401 });
    if (session.role !== "candidate") return NextResponse.json({ error: "Candidate account required." }, { status: 403 });

    const data = await db.select({
      id: applications.id,
      status: applications.status,
      appliedAt: applications.appliedAt,
      coverLetter: applications.coverLetter,
      jobId: jobs.id,
      jobTitle: jobs.title,
      companyName: companies.name,
      location: jobs.location,
      jobType: jobs.jobType,
    }).from(applications)
      .innerJoin(jobs, eq(applications.jobId, jobs.id))
      .leftJoin(companies, eq(jobs.companyId, companies.id))
      .where(eq(applications.candidateId, session.id))
      .orderBy(desc(applications.appliedAt));

    return NextResponse.json({ applications: data });
  } catch (error) {
    console.error("My applications error:", error);
    return NextResponse.json({ error: "Unable to load applications." }, { status: 500 });
  }
}
