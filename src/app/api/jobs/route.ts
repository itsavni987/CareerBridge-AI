import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { jobs, companies } from "@/app/db/schema";

export async function GET() {
  try {
    const data = await db
      .select({
        id: jobs.id,
        title: jobs.title,
        description: jobs.description,
        location: jobs.location,
        jobType: jobs.jobType,
        experienceLevel: jobs.experienceLevel,
        salaryMin: jobs.salaryMin,
        salaryMax: jobs.salaryMax,
        createdAt: jobs.createdAt,
        companyName: companies.name,
      })
      .from(jobs)
      .leftJoin(companies, eq(jobs.companyId, companies.id))
      .where(eq(jobs.status, "published"))
      .orderBy(desc(jobs.createdAt));

    return NextResponse.json({ jobs: data });
  } catch (error) {
    console.error("Public jobs error:", error);
    return NextResponse.json({ error: "Unable to load jobs" }, { status: 500 });
  }
}
