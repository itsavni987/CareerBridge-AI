"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Job = {
  id: string;
  title: string;
  description: string;
  location: string | null;
  jobType: string | null;
  experienceLevel: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  companyName: string | null;
};

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/jobs")
      .then(async (res) => {
        if (!res.ok) throw new Error("Jobs load nahi ho paayi.");
        return res.json();
      })
      .then((data) => setJobs(data.jobs || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredJobs = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return jobs;
    return jobs.filter((job) =>
      [job.title, job.companyName, job.location, job.description, job.jobType]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [jobs, search]);

  const salary = (job: Job) => {
    if (job.salaryMin == null && job.salaryMax == null) return "Salary not disclosed";
    return `₹${job.salaryMin?.toLocaleString("en-IN") ?? "0"} - ₹${job.salaryMax?.toLocaleString("en-IN") ?? "Negotiable"}`;
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-2xl font-bold text-blue-700">CareerBridge AI</Link>
          <Link href="/candidate" className="font-medium text-slate-600 hover:text-blue-700">Dashboard</Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <p className="font-semibold text-blue-700">FIND YOUR NEXT OPPORTUNITY</p>
        <h1 className="mt-2 text-4xl font-bold">Explore jobs</h1>
        <p className="mt-3 text-slate-600">Discover published opportunities from companies.</p>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by job title, company, skill or location..."
          className="mt-8 w-full rounded-xl border border-slate-300 bg-white px-5 py-4 outline-none focus:border-blue-600"
        />

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-xl font-bold">Available opportunities</h2>
          <span className="text-sm text-slate-500">{filteredJobs.length} jobs found</span>
        </div>

        {loading && <p className="py-12 text-slate-500">Loading jobs...</p>}
        {error && <p className="py-12 text-red-600">{error}</p>}

        {!loading && !error && filteredJobs.length === 0 && (
          <div className="mt-6 rounded-2xl border bg-white p-10 text-center">
            <h3 className="text-xl font-semibold">No jobs found</h3>
            <p className="mt-2 text-slate-500">Try another search, or check back later.</p>
          </div>
        )}

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {filteredJobs.map((job) => (
            <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold">{job.title}</h3>
                  <p className="mt-1 font-medium text-blue-700">{job.companyName || "Company"}</p>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">Published</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-600">
                {job.location && <span className="rounded-lg bg-slate-100 px-3 py-1">{job.location}</span>}
                {job.jobType && <span className="rounded-lg bg-slate-100 px-3 py-1">{job.jobType}</span>}
                {job.experienceLevel && <span className="rounded-lg bg-slate-100 px-3 py-1">{job.experienceLevel}</span>}
              </div>
              <p className="mt-4 line-clamp-3 whitespace-pre-line text-sm text-slate-600">{job.description}</p>
              <p className="mt-4 font-semibold">{salary(job)}</p>
              <Link
                href={`/jobs/${job.id}`}
                className="mt-5 inline-block rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
              >
                View details
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
