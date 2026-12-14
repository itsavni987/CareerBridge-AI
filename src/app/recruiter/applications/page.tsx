"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Application = {
  id: string;
  status: string;
  coverLetter: string | null;
  appliedAt: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  jobId: string;
  jobTitle: string;
};

const statuses = ["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"];

export default function RecruiterApplicationsPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [updating, setUpdating] = useState("");

  async function loadApplications() {
    try {
      const res = await fetch("/api/recruiter/applications");
      const data = await res.json();
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok) throw new Error(data.error || "Unable to load applicants");
      setItems(data.applications || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadApplications(); }, []);

  async function changeStatus(id: string, status: string) {
    setUpdating(id);
    setError("");
    try {
      const res = await fetch(`/api/recruiter/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Status update failed");
      setItems(old => old.map(item => item.id === id ? { ...item, status } : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdating("");
    }
  }

  const visible = filter === "all" ? items : items.filter(item => item.status === filter);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-6xl justify-between">
          <Link href="/" className="text-xl font-bold text-blue-700">CareerBridge AI</Link>
          <Link href="/recruiter" className="text-blue-700">Recruiter Dashboard</Link>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <p className="font-semibold text-blue-700">RECRUITMENT MANAGEMENT</p>
        <h1 className="mt-2 text-3xl font-bold">Applicants</h1>
        <p className="mt-2 text-slate-600">Review candidates who applied to your job postings.</p>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <p className="font-semibold">{visible.length} applications</p>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-lg border bg-white px-4 py-3">
            <option value="all">All applications</option>
            {statuses.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        {error && <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
        {loading && <p className="py-12 text-slate-500">Loading applicants...</p>}

        {!loading && visible.length === 0 && (
          <div className="mt-6 rounded-2xl border bg-white p-10 text-center">
            <h2 className="text-xl font-semibold">No applications found</h2>
            <p className="mt-2 text-slate-500">Applications for your published jobs will appear here.</p>
          </div>
        )}

        <div className="mt-6 grid gap-5">
          {visible.map(item => (
            <article key={item.id} className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">{item.candidateName}</h2>
                  <p className="mt-1 text-blue-700">{item.candidateEmail}</p>
                  <p className="mt-3 text-sm text-slate-500">Applied for: <strong className="text-slate-800">{item.jobTitle}</strong></p>
                  <p className="mt-1 text-xs text-slate-500">Date: {new Date(item.appliedAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold">Application status</label>
                  <select
                    value={item.status}
                    disabled={updating === item.id}
                    onChange={e => changeStatus(item.id, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-3 capitalize disabled:opacity-50"
                  >
                    {statuses.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                  {updating === item.id && <p className="mt-1 text-xs text-blue-600">Updating...</p>}
                </div>
              </div>
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <h3 className="font-semibold">Cover letter</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.coverLetter || "No cover letter provided."}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
