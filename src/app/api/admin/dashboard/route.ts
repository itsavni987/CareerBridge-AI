import { NextResponse } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { users, jobs, applications } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const [
      totalUsers, candidates, recruiters, totalJobs, publishedJobs,
      totalApplications, applied, reviewing, shortlisted, interviews, rejected, hired,
      recentApplications
    ] = await Promise.all([
      db.select({ value: count() }).from(users),
      db.select({ value: count() }).from(users).where(eq(users.role, "candidate")),
      db.select({ value: count() }).from(users).where(eq(users.role, "recruiter")),
      db.select({ value: count() }).from(jobs),
      db.select({ value: count() }).from(jobs).where(eq(jobs.status, "published")),
      db.select({ value: count() }).from(applications),
      db.select({ value: count() }).from(applications).where(eq(applications.status, "applied")),
      db.select({ value: count() }).from(applications).where(eq(applications.status, "reviewing")),
      db.select({ value: count() }).from(applications).where(eq(applications.status, "shortlisted")),
      db.select({ value: count() }).from(applications).where(eq(applications.status, "interview")),
      db.select({ value: count() }).from(applications).where(eq(applications.status, "rejected")),
      db.select({ value: count() }).from(applications).where(eq(applications.status, "hired")),
      db.select({
        id: applications.id,
        candidateName: users.name,
        candidateEmail: users.email,
        jobTitle: jobs.title,
        status: applications.status,
        appliedAt: applications.appliedAt,
      })
      .from(applications)
      .innerJoin(users, eq(applications.candidateId, users.id))
      .innerJoin(jobs, eq(applications.jobId, jobs.id))
      .orderBy(desc(applications.appliedAt))
      .limit(8),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers: totalUsers[0].value,
        candidates: candidates[0].value,
        recruiters: recruiters[0].value,
        totalJobs: totalJobs[0].value,
        publishedJobs: publishedJobs[0].value,
        totalApplications: totalApplications[0].value,
        applicationStatus: {
          applied: applied[0].value,
          reviewing: reviewing[0].value,
          shortlisted: shortlisted[0].value,
          interview: interviews[0].value,
          rejected: rejected[0].value,
          hired: hired[0].value,
        },
      },
      recentApplications,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return NextResponse.json({ error: "Could not load admin dashboard" }, { status: 500 });
  }
}
