import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { applications, jobs, applicationEvents } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

const allowedStatuses = ["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"] as const;

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Please login" }, { status: 401 });
    if (session.role !== "recruiter" && session.role !== "admin") return NextResponse.json({ error: "Recruiter access required" }, { status: 403 });

    const { id } = await context.params;
    const body = await request.json();
    if (!allowedStatuses.includes(body.status)) {
      return NextResponse.json({ error: "Invalid application status" }, { status: 400 });
    }

    const [existing] = await db.select({
      id: applications.id,
      status: applications.status,
    })
    .from(applications)
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .where(and(
      eq(applications.id, id),
      eq(jobs.createdBy, session.id)
    ));

    if (!existing) return NextResponse.json({ error: "Application not found" }, { status: 404 });

    const [updated] = await db.update(applications)
      .set({ status: body.status, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning();

    await db.insert(applicationEvents).values({
      applicationId: id,
      changedBy: session.id,
      oldStatus: existing.status,
      newStatus: body.status,
      note: "Status updated by recruiter",
    });

    return NextResponse.json({ message: "Application status updated", application: updated });
  } catch (error) {
    console.error("Application status update error:", error);
    return NextResponse.json({ error: "Unable to update status" }, { status: 500 });
  }
}

