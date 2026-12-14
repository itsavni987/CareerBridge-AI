"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "candidate" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Signup failed");
      router.push(data.user.role === "recruiter" ? "/recruiter" : "/candidate");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setLoading(false); }
  }

  return <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-5">
    <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
      <Link href="/" className="text-sm text-blue-400">← CareerBridge AI</Link>
      <h1 className="mt-5 text-3xl font-bold">Create your account</h1>
      <p className="mt-2 text-slate-400">Start your next career move.</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        <label className="block text-sm">Full name<input required minLength={2} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" /></label>
        <label className="block text-sm">Email<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" /></label>
        <label className="block text-sm">Password (minimum 8 characters)<input required minLength={8} type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" /></label>
        <label className="block text-sm">I am joining as<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"><option value="candidate">Candidate</option><option value="recruiter">Recruiter</option></select></label>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-blue-600 p-3 font-semibold hover:bg-blue-500 disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="mt-6 text-sm text-slate-400">Already registered? <Link className="text-blue-400" href="/login">Log in</Link></p>
    </section>
  </main>;
}
