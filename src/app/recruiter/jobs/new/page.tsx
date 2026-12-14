"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewJobPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    companyName: "", title: "", description: "", location: "",
    jobType: "Full-time", experienceLevel: "Fresher",
    salaryMin: "", salaryMax: "", applicationDeadline: "", status: "published"
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/recruiter/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create job");
      router.push("/recruiter/jobs");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const input = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-600";
  const label = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/recruiter" className="text-sm font-semibold text-blue-700">← Back to dashboard</Link>
        <div className="mb-7 mt-5">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">CareerBridge AI</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Post a new job</h1>
          <p className="mt-2 text-slate-600">Share an opportunity with candidates.</p>
        </div>
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <label className={label}>Company name *</label>
            <input className={input} name="companyName" value={form.companyName} onChange={change} required placeholder="e.g. CareerBridge Technologies" />
          </div>
          <div>
            <label className={label}>Job title *</label>
            <input className={input} name="title" value={form.title} onChange={change} required placeholder="e.g. Frontend Developer Intern" />
          </div>
          <div>
            <label className={label}>Job description *</label>
            <textarea className={input} name="description" value={form.description} onChange={change} required rows={6} placeholder="Responsibilities, required skills and qualifications..." />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={label}>Location</label>
              <input className={input} name="location" value={form.location} onChange={change} placeholder="Remote / Bhopal" />
            </div>
            <div>
              <label className={label}>Job type</label>
              <select className={input} name="jobType" value={form.jobType} onChange={change}>
                <option>Full-time</option><option>Internship</option><option>Part-time</option><option>Contract</option>
              </select>
            </div>
            <div>
              <label className={label}>Experience level</label>
              <select className={input} name="experienceLevel" value={form.experienceLevel} onChange={change}>
                <option>Fresher</option><option>Entry-level</option><option>1-3 years</option><option>3-5 years</option><option>5+ years</option>
              </select>
            </div>
            <div>
              <label className={label}>Application deadline</label>
              <input className={input} type="date" name="applicationDeadline" value={form.applicationDeadline} onChange={change} />
            </div>
            <div>
              <label className={label}>Minimum salary (₹)</label>
              <input className={input} type="number" min="0" name="salaryMin" value={form.salaryMin} onChange={change} placeholder="e.g. 10000" />
            </div>
            <div>
              <label className={label}>Maximum salary (₹)</label>
              <input className={input} type="number" min="0" name="salaryMax" value={form.salaryMax} onChange={change} placeholder="e.g. 20000" />
            </div>
          </div>
          <div>
            <label className={label}>Publish status</label>
            <select className={input} name="status" value={form.status} onChange={change}>
              <option value="published">Publish now</option><option value="draft">Save as draft</option>
            </select>
          </div>
          {message && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{message}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-60">
            {loading ? "Saving..." : "Create job"}
          </button>
        </form>
      </div>
    </main>
  );
}
