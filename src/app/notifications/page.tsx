"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Notification = {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  link: string | null;
  createdAt: string;
};

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadNotifications() {
    try {
      const response = await fetch("/api/notifications");
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Unable to load notifications.");

      setItems(data.notifications || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markAllRead() {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });

    if (response.ok) {
      setItems(previous => previous.map(item => ({ ...item, isRead: true })));
    }
  }

  async function openNotification(item: Notification) {
    if (!item.isRead) {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });

      setItems(previous => previous.map(n =>
        n.id === item.id ? { ...n, isRead: true } : n
      ));
    }

    if (item.link) window.location.href = item.link;
  }

  const unreadCount = items.filter(item => !item.isRead).length;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300">← Back to Home</Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="mt-2 text-sm text-slate-400">
              You have {unreadCount} unread notification(s).
            </p>
          </div>

          <button
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Mark all as read
          </button>
        </div>

        {loading ? (
          <p className="mt-10 text-slate-400">Loading notifications...</p>
        ) : error ? (
          <p className="mt-10 text-red-400">{error}</p>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <p className="text-lg font-semibold">No notifications yet</p>
            <p className="mt-2 text-sm text-slate-400">New updates will appear here.</p>
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            {items.map(item => (
              <button
                key={item.id}
                onClick={() => openNotification(item)}
                className={`w-full rounded-xl border p-5 text-left transition hover:border-indigo-500 ${
                  item.isRead
                    ? "border-slate-800 bg-slate-900"
                    : "border-indigo-500/50 bg-indigo-950/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold">{item.title}</h2>
                  {!item.isRead && (
                    <span className="shrink-0 rounded-full bg-indigo-500 px-2 py-1 text-xs">New</span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-300">{item.message}</p>
                <p className="mt-3 text-xs text-slate-500">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
