"use client";

import { useEffect, useState } from "react";

type Resume = { id: string; title: string | null };
type Job = {
  id: string;
  title: string;
  description: string;
  location: string | null;
  jobType: string | null;
  experienceLevel: string | null;
  companyName: string;
};
type Analysis = {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  explanation: string;
  recommendations: string[];
  learningRoadmap: string[];
};

export default function CandidateMatchesPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [results, setResults] = useState<Record<string, Analysis>>({});
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  async function loadData() {
    setError("");
    try {
      const response = await fetch("/api/candidate/job-matches");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load data");
      setResumes(data.resumes || []);
      setJobs(data.jobs || []);
      if (data.resumes?.length) setResumeId(data.resumes[0].id);

      const previous: Record<string, Analysis> = {};
      for (const match of data.matches || []) {
        if (match.explanation && typeof match.explanation === "object") {
          previous[match.jobId] = match.explanation;
        }
      }
      setResults(previous);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function matchJob(jobId: string) {
    if (!resumeId) {
      setError("Please upload a resume first.");
      return;
    }
    setLoading(jobId);
    setError("");
    try {
      const response = await fetch("/api/candidate/job-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId, jobId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI matching failed");
      setResults(old => ({ ...old, [jobId]: data.analysis }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI matching failed");
    } finally {
      setLoading("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <a href="/candidate" className="text-sm font-semibold text-blue-700 hover:underline">← Candidate Dashboard</a>
        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">CareerBridge AI</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">AI Job Matching</h1>
          <p className="mt-2 text-slate-600">Compare your resume with jobs and discover the skills you need to improve.</p>
        </div>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block text-sm font-bold">Select your resume</label>
          <select
            value={resumeId}
            onChange={e => setResumeId(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600 sm:max-w-xl"
          >
            <option value="">Choose a resume</option>
            {resumes.map(r => <option key={r.id} value={r.id}>{r.title || "My Resume"}</option>)}
          </select>
          {resumes.length === 0 && loaded && (
            <p className="mt-3 text-sm text-amber-700">No resume found. <a className="font-bold underline" href="/candidate/resume">Upload your resume first.</a></p>
          )}
        </section>

        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        <div className="mt-8 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Published Jobs ({jobs.length})</h2>
          <a href="/jobs" className="text-sm font-semibold text-blue-700 hover:underline">Browse all jobs →</a>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          {jobs.map(job => {
            const result = results[job.id];
            const busy = loading === job.id;
            return (
              <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{job.title}</h3>
                    <p className="mt-1 text-sm font-medium text-slate-600">{job.companyName}</p>
                  </div>
                  {result && <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{result.score}/100 match</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                  {job.location && <span className="rounded-full bg-slate-100 px-3 py-1">{job.location}</span>}
                  {job.jobType && <span className="rounded-full bg-slate-100 px-3 py-1">{job.jobType}</span>}
                  {job.experienceLevel && <span className="rounded-full bg-slate-100 px-3 py-1">{job.experienceLevel}</span>}
                </div>
                <p className="mt-4 line-clamp-3 whitespace-pre-line text-sm leading-6 text-slate-600">{job.description}</p>
                <button
                  onClick={() => matchJob(job.id)}
                  disabled={!!loading || !resumeId}
                  className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? "Analyzing with AI..." : result ? "Re-analyze with AI" : "Match My Resume"}
                </button>

                {result && (
                  <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                    <div>
                      <div className="mb-2 flex justify-between text-sm font-bold">
                        <span>Resume–Job Alignment</span><span>{result.score}%</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${result.score}%` }} />
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{result.explanation}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-green-700">Matched Skills</h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {result.matchedSkills.map((s, i) => <span key={i} className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-800">{s}</span>)}
                        {!result.matchedSkills.length && <p className="text-sm text-slate-500">No clearly matched skills found.</p>}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-red-700">Skill Gaps</h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {result.missingSkills.map((s, i) => <span key={i} className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-800">{s}</span>)}
                        {!result.missingSkills.length && <p className="text-sm text-slate-500">No major skill gaps identified.</p>}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">Recommendations</h4>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">
                        {result.recommendations.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">Learning Roadmap</h4>
                      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-600">
                        {result.learningRoadmap.map((s, i) => <li key={i}>{s}</li>)}
                      </ol>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
        {loaded && jobs.length === 0 && <p className="mt-6 rounded-xl bg-white p-6 text-slate-600">No published jobs available yet.</p>}
        <p className="mt-8 text-center text-xs text-slate-500">AI alignment scores are guidance, not a prediction of hiring outcomes.</p>
      </div>
    </main>
  );
}
