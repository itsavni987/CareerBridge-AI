"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Job = {
  id: string;
  title: string;
  description: string;
  location: string | null;
  jobType: string | null;
  experienceLevel: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  applicationDeadline: string | null;
  companyName: string | null;
  companyDescription: string | null;
  website: string | null;
};

export default function JobDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [job, setJob] = useState<Job | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/jobs/${id}`)
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Job not found");
        setJob(data.job);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function apply() {
    setApplying(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(`/api/jobs/${id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverLetter }),
      });
      const data = await res.json();
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok) throw new Error(data.error || "Application failed");
      setMessage(data.message || "Application submitted!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setApplying(false);
    }
  }

  const salary = job && (job.salaryMin != null || job.salaryMax != null)
    ? `₹${job.salaryMin?.toLocaleString("en-IN") ?? "0"} - ₹${job.salaryMax?.toLocaleString("en-IN") ?? "Negotiable"}`
    : "Not disclosed";

  if (loading) return <main className="min-h-screen p-10 text-center">Loading job...</main>;
  if (error && !job) return <main className="min-h-screen p-10 text-center text-red-600">{error}<p><Link href="/jobs" className="text-blue-700">Back to jobs</Link></p></main>;
  if (!job) return null;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-4xl justify-between">
          <Link href="/" className="text-xl font-bold text-blue-700">CareerBridge AI</Link>
          <Link href="/jobs" className="text-blue-700">All jobs</Link>
        </div>
      </header>
      <section className="mx-auto max-w-4xl px-5 py-10">
        <Link href="/jobs" className="text-sm font-medium text-blue-700">← Back to jobs</Link>
        <article className="mt-5 rounded-2xl border bg-white p-7 shadow-sm">
          <p className="font-semibold text-blue-700">{job.companyName || "Company"}</p>
          <h1 className="mt-2 text-3xl font-bold">{job.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-600">
            {job.location && <span className="rounded-lg bg-slate-100 px-3 py-2">{job.location}</span>}
            {job.jobType && <span className="rounded-lg bg-slate-100 px-3 py-2">{job.jobType}</span>}
            {job.experienceLevel && <span className="rounded-lg bg-slate-100 px-3 py-2">{job.experienceLevel}</span>}
          </div>
          <p className="mt-5 text-lg font-semibold">{salary}</p>
          {job.applicationDeadline && <p className="mt-2 text-sm text-slate-500">Apply before: {String(job.applicationDeadline).slice(0, 10)}</p>}
          <hr className="my-7" />
          <h2 className="text-xl font-bold">Job description</h2>
          <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-700">{job.description}</p>
          {job.companyDescription && <><h2 className="mt-7 text-xl font-bold">About company</h2><p className="mt-2 text-slate-600">{job.companyDescription}</p></>}
          {job.website && <a href={job.website} target="_blank" rel="noreferrer" className="mt-3 inline-block text-blue-700 underline">Company website</a>}
        </article>

        <section className="mt-6 rounded-2xl border bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold">Apply for this position</h2>
          <p className="mt-2 text-sm text-slate-600">Add an optional cover letter to introduce yourself.</p>
          <textarea
            value={coverLetter}
            onChange={e => setCoverLetter(e.target.value)}
            rows={5}
            maxLength={5000}
            placeholder="Why are you a good fit for this role?"
            className="mt-4 w-full rounded-xl border border-slate-300 p-4 outline-none focus:border-blue-600"
          />
          {message && <p className="mt-3 text-green-700">{message} <Link href="/candidate/applications" className="underline">View applications</Link></p>}
          {error && <p className="mt-3 text-red-600">{error}</p>}
          <button onClick={apply} disabled={applying || !!message} className="mt-5 rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white disabled:opacity-50">
            {applying ? "Submitting..." : message ? "Applied" : "Apply Now"}
          </button>
          <p className="mt-3 text-xs text-slate-500">You must be logged in with a candidate account to apply.</p>
        </section>
      </section>
    </main>
  );
}
