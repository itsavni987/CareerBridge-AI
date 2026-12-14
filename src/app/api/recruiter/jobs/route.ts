import { NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "@/app/db";
import { jobs, companies, recruiterProfiles } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "recruiter" && session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await db.select({
      id: jobs.id,
      title: jobs.title,
      description: jobs.description,
      location: jobs.location,
      jobType: jobs.jobType,
      experienceLevel: jobs.experienceLevel,
      salaryMin: jobs.salaryMin,
      salaryMax: jobs.salaryMax,
      status: jobs.status,
      applicationDeadline: jobs.applicationDeadline,
      createdAt: jobs.createdAt,
      companyName: companies.name,
    }).from(jobs)
      .leftJoin(companies, eq(jobs.companyId, companies.id))
      .where(eq(jobs.createdBy, session.id))
      .orderBy(desc(jobs.createdAt));

    return NextResponse.json({ jobs: rows });
  } catch (error) {
    console.error("Fetch jobs failed:", error);
    return NextResponse.json({ error: "Could not fetch jobs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "recruiter" && session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const companyName = String(body.companyName || "").trim();

    if (!title || !description || !companyName) {
      return NextResponse.json({ error: "Title, description and company are required" }, { status: 400 });
    }

    const profiles = await db.select().from(recruiterProfiles)
      .where(eq(recruiterProfiles.userId, session.id)).limit(1);

    let companyId = profiles[0]?.companyId ?? null;

    if (!companyId) {
      const company = await db.insert(companies).values({
        name: companyName,
        slug: companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + randomUUID().slice(0, 8),
      }).returning({ id: companies.id });

      companyId = company[0].id;

      if (profiles.length) {
        await db.update(recruiterProfiles)
          .set({ companyId, updatedAt: new Date() })
          .where(eq(recruiterProfiles.userId, session.id));
      } else {
        await db.insert(recruiterProfiles).values({
          userId: session.id,
          companyId,
        });
      }
    }

    const status = body.status === "published" ? "published" : "draft";
    const salaryMin = body.salaryMin === "" || body.salaryMin == null ? null : Number(body.salaryMin);
    const salaryMax = body.salaryMax === "" || body.salaryMax == null ? null : Number(body.salaryMax);

    const created = await db.insert(jobs).values({
      companyId,
      createdBy: session.id,
      title,
      description,
      location: body.location || null,
      jobType: body.jobType || null,
      experienceLevel: body.experienceLevel || null,
      salaryMin: Number.isFinite(salaryMin) ? salaryMin : null,
      salaryMax: Number.isFinite(salaryMax) ? salaryMax : null,
      status,
      applicationDeadline: body.applicationDeadline || null,
    }).returning({ id: jobs.id });

    return NextResponse.json({ message: "Job created successfully", id: created[0].id }, { status: 201 });
  } catch (error) {
    console.error("Create job failed:", error);
    return NextResponse.json({ error: "Could not create job. Check server terminal." }, { status: 500 });
  }
}

