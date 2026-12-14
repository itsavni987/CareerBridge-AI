import Link from "next/link";
import NotificationBell from "@/components/NotificationBell";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function RecruiterDashboard() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "recruiter" && user.role !== "admin") redirect("/candidate");

  return <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div><p className="text-sm text-blue-400">CAREERBRIDGE AI</p><h1 className="mt-2 text-3xl font-bold">Recruiter dashboard</h1><p className="mt-1 text-slate-400">Welcome, {user.email}</p></div>
        <div className="flex items-center gap-3"><NotificationBell /><form action="/api/auth/logout" method="post"><button className="rounded-lg border border-slate-700 px-4 py-2 text-sm">Log out</button></form></div>
      </header>
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["Post a job","Create and publish a new opening.","/recruiter/jobs/new"],
          ["Manage jobs","Review and update your job posts.","/recruiter/jobs"],
          ["Applicants","Review incoming applications.","/recruiter/applicants"],
        ].map(([title,desc,href])=><Link key={title} href={href} className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-blue-500"><h2 className="text-xl font-semibold">{title}</h2><p className="mt-2 text-sm text-slate-400">{desc}</p><span className="mt-5 inline-block text-sm text-blue-400">Open â†’</span></Link>)}
      </section>
      <p className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">Your hiring workspace is ready. Post jobs, manage openings, and review applications from one place.</p>
    </div>
  </main>;
}



