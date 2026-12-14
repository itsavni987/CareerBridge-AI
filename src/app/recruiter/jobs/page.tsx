"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Job = {
  id: string; title: string; description: string; location: string | null;
  jobType: string | null; experienceLevel: string | null;
  salaryMin: number | null; salaryMax: number | null; status: string;
  applicationDeadline: string | null; createdAt: string; companyName: string | null;
};

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/recruiter/jobs")
      .then(async r => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Could not load jobs");
        setJobs(data.jobs || []);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/recruiter" className="text-sm font-semibold text-blue-700">← Back to dashboard</Link>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-wider text-blue-700">CareerBridge AI</p><h1 className="mt-2 text-3xl font-bold text-slate-900">Manage jobs</h1><p className="mt-2 text-slate-600">Your posted opportunities and drafts.</p></div>
          <Link href="/recruiter/jobs/new" className="rounded-xl bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800">+ Post a job</Link>
        </div>
        {loading && <p className="mt-8 text-slate-600">Loading your jobs...</p>}
        {error && <p className="mt-8 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        {!loading && !error && jobs.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="text-xl font-bold text-slate-900">No jobs posted yet</h2><p className="mt-2 text-slate-600">Create your first job opening to get started.</p><Link href="/recruiter/jobs/new" className="mt-5 inline-block rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white">Post your first job</Link></div>}
        <div className="mt-8 grid gap-4">
          {jobs.map(job => <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">{job.title}</h2><p className="mt-1 text-sm text-slate-600">{job.companyName || "Company"} · {job.location || "Location not specified"}</p></div><span className={"rounded-full px-3 py-1 text-xs font-bold " + (job.status === "published" ? "bg-green-100 text-green-700" : job.status === "closed" ? "bg-slate-200 text-slate-700" : "bg-amber-100 text-amber-700")}>{job.status}</span></div>
            <p className="mt-4 line-clamp-3 whitespace-pre-wrap text-sm text-slate-600">{job.description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600"><span className="rounded-lg bg-slate-100 px-3 py-2">{job.jobType || "Job type not set"}</span><span className="rounded-lg bg-slate-100 px-3 py-2">{job.experienceLevel || "Experience not set"}</span>{(job.salaryMin || job.salaryMax) && <span className="rounded-lg bg-slate-100 px-3 py-2">₹{job.salaryMin ?? 0} - ₹{job.salaryMax ?? "—"}</span>}</div>
          </article>)}
        </div>
      </div>
    </main>
  );
}
