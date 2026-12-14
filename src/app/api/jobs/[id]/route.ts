import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/app/db";
import { jobs, companies } from "@/app/db/schema";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const result = await db.select({
      id: jobs.id,
      title: jobs.title,
      description: jobs.description,
      location: jobs.location,
      jobType: jobs.jobType,
      experienceLevel: jobs.experienceLevel,
      salaryMin: jobs.salaryMin,
      salaryMax: jobs.salaryMax,
      applicationDeadline: jobs.applicationDeadline,
      createdAt: jobs.createdAt,
      companyName: companies.name,
      companyDescription: companies.description,
      website: companies.website,
    }).from(jobs)
      .leftJoin(companies, eq(jobs.companyId, companies.id))
      .where(eq(jobs.id, id));

    if (!result.length || !result[0]) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    if (result[0].id && !result[0].title) {
      return NextResponse.json({ error: "Invalid job" }, { status: 404 });
    }
    return NextResponse.json({ job: result[0] });
  } catch (error) {
    console.error("Job detail error:", error);
    return NextResponse.json({ error: "Unable to load job" }, { status: 500 });
  }
}
