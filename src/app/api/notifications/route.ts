import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { notifications } from "@/app/db/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Please login first." }, { status: 401 });
    }

    const items = await db.select()
      .from(notifications)
      .where(eq(notifications.userId, session.id))
      .orderBy(desc(notifications.createdAt))
      .limit(50);

    const unreadCount = items.filter(item => !item.isRead).length;

    return NextResponse.json({ notifications: items, unreadCount });
  } catch (error) {
    console.error("Notifications GET error:", error);
    return NextResponse.json({ error: "Unable to load notifications." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Please login first." }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));

    if (body.markAllRead === true) {
      await db.update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, session.id));
    } else if (typeof body.id === "string") {
      await db.update(notifications)
        .set({ isRead: true })
        .where(and(
          eq(notifications.id, body.id),
          eq(notifications.userId, session.id)
        ));
    } else {
      return NextResponse.json({ error: "Notification ID required." }, { status: 400 });
    }

    return NextResponse.json({ message: "Notification updated successfully." });
  } catch (error) {
    console.error("Notifications PATCH error:", error);
    return NextResponse.json({ error: "Unable to update notification." }, { status: 500 });
  }
}
