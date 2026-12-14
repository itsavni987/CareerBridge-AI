"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Application = {
  id: string;
  status: string;
  appliedAt: string;
  jobId: string;
  jobTitle: string;
  companyName: string | null;
  location: string | null;
  jobType: string | null;
};

export default function MyApplicationsPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/candidate/applications")
      .then(async res => {
        const data = await res.json();
        if (res.status === 401) {
          window.location.href = "/login";
          return null;
        }
        if (!res.ok) throw new Error(data.error || "Unable to load applications");
        return data;
      })
      .then(data => { if (data) setItems(data.applications || []); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-5xl justify-between">
          <Link href="/" className="text-xl font-bold text-blue-700">CareerBridge AI</Link>
          <Link href="/jobs" className="text-blue-700">Explore jobs</Link>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-5 py-10">
        <h1 className="text-3xl font-bold">My Applications</h1>
        <p className="mt-2 text-slate-600">Track the status of your job applications.</p>
        {loading && <p className="py-10">Loading applications...</p>}
        {error && <p className="py-10 text-red-600">{error}</p>}
        {!loading && !error && items.length === 0 && (
          <div className="mt-7 rounded-2xl border bg-white p-10 text-center">
            <h2 className="text-xl font-semibold">No applications yet</h2>
            <p className="mt-2 text-slate-500">Explore jobs and apply to get started.</p>
            <Link href="/jobs" className="mt-5 inline-block rounded-lg bg-blue-700 px-5 py-3 text-white">Explore jobs</Link>
          </div>
        )}
        <div className="mt-7 grid gap-4">
          {items.map(item => (
            <article key={item.id} className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{item.jobTitle}</h2>
                  <p className="mt-1 text-blue-700">{item.companyName || "Company"}</p>
                  <p className="mt-2 text-sm text-slate-500">{[item.location, item.jobType].filter(Boolean).join(" · ")}</p>
                  <p className="mt-2 text-xs text-slate-500">Applied: {new Date(item.appliedAt).toLocaleDateString("en-IN")}</p>
                </div>
                <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold capitalize text-blue-700">{item.status.replaceAll("_", " ")}</span>
              </div>
              <Link href={`/jobs/${item.jobId}`} className="mt-4 inline-block text-sm font-semibold text-blue-700 underline">View job</Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
