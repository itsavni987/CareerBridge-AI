"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed");
      router.push(data.user.role === "recruiter" ? "/recruiter" : "/candidate");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setLoading(false); }
  }

  return <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-5">
    <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
      <Link href="/" className="text-sm text-blue-400">← CareerBridge AI</Link>
      <h1 className="mt-5 text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-slate-400">Log in to continue to your workspace.</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        <label className="block text-sm">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" /></label>
        <label className="block text-sm">Password<input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" /></label>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-blue-600 p-3 font-semibold hover:bg-blue-500 disabled:opacity-60">{loading ? "Logging in..." : "Log in"}</button>
      </form>
      <p className="mt-6 text-sm text-slate-400">New to CareerBridge? <Link className="text-blue-400" href="/signup">Create account</Link></p>
    </section>
  </main>;
}
