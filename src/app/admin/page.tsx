"use client";

import { useEffect, useState } from "react";
import NotificationBell from "@/components/NotificationBell";

type Dashboard = {
  stats: {
    totalUsers: number;
    candidates: number;
    recruiters: number;
    totalJobs: number;
    publishedJobs: number;
    totalApplications: number;
    applicationStatus: Record<string, number>;
  };
  recentApplications: {
    id: string;
    candidateName: string;
    candidateEmail: string;
    jobTitle: string;
    status: string;
    appliedAt: string;
  }[];
};

export default function AdminDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(async response => {
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || "Unable to load dashboard");
        setData(json);
      })
      .catch(e => setError(e.message || "Something went wrong"))
      .finally(() => setLoading(false));
  }, []);

  const cards = data ? [
    ["Total Users", data.stats.totalUsers, "All registered accounts"],
    ["Candidates", data.stats.candidates, "Candidate accounts"],
    ["Recruiters", data.stats.recruiters, "Recruiter accounts"],
    ["Total Jobs", data.stats.totalJobs, `${data.stats.publishedJobs} published`],
    ["Applications", data.stats.totalApplications, "Total submissions"],
  ] : [];

  const statuses = [
    ["Applied", "applied"],
    ["Reviewing", "reviewing"],
    ["Shortlisted", "shortlisted"],
    ["Interview", "interview"],
    ["Rejected", "rejected"],
    ["Hired", "hired"],
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-4 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-blue-700">CAREERBRIDGE AI</p>
            <h1 className="mt-1 text-2xl font-extrabold">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
          <a href="/login" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Login / Switch account</a>
        </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        {loading && <p className="rounded-xl bg-white p-6 text-slate-600">Loading admin dashboard...</p>}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-bold">{error}</p>
            {error.includes("Admin access") && <p className="mt-2 text-sm">Please sign in with an account whose role is admin.</p>}
          </div>
        )}

        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {cards.map(([label, value, note]) => (
                <section key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <p className="mt-3 text-3xl font-extrabold">{value}</p>
                  <p className="mt-1 text-xs text-slate-500">{note}</p>
                </section>
              ))}
            </div>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold">Application Overview</h2>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {statuses.map(([label, key]) => (
                  <div key={key} className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-2 text-2xl font-bold">{data.stats.applicationStatus[key] ?? 0}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5 sm:px-6">
                <h2 className="text-lg font-bold">Recent Applications</h2>
                <p className="mt-1 text-sm text-slate-500">Latest candidate submissions across the platform</p>
              </div>
              {data.recentApplications.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">No applications received yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Candidate</th>
                        <th className="px-5 py-3">Job</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Applied</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.recentApplications.map(application => (
                        <tr key={application.id}>
                          <td className="px-5 py-4">
                            <p className="font-semibold">{application.candidateName}</p>
                            <p className="text-xs text-slate-500">{application.candidateEmail}</p>
                          </td>
                          <td className="px-5 py-4 font-medium">{application.jobTitle}</td>
                          <td className="px-5 py-4">
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">{application.status}</span>
                          </td>
                          <td className="px-5 py-4 text-slate-500">{new Date(application.appliedAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}




