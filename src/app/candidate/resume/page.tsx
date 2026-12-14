"use client";

import { useEffect, useState, FormEvent } from "react";

type Resume = {
  id: string;
  title: string | null;
  isPrimary: boolean;
  createdAt: string;
  extractedText: string | null;
};

type Analysis = {
  score: number;
  summary: string;
  skills: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  sectionsFound: string[];
};

export default function CandidateResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [analyses, setAnalyses] = useState<Record<string, Analysis>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadResumes() {
    try {
      const response = await fetch("/api/candidate/resumes");
      const data = await response.json();
      if (response.ok) setResumes(data.resumes || []);
      else setError(data.error || "Could not load resumes");
    } catch {
      setError("Could not connect to the server");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadResumes(); }, []);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Please select a PDF or DOCX resume");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("/api/candidate/resumes", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed");

      setMessage(`${data.message}. Extracted ${data.extractedCharacters} characters.`);
      setFile(null);
      setAnalyses({});
      const input = document.getElementById("resume-file") as HTMLInputElement | null;
      if (input) input.value = "";
      await loadResumes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function analyzeResume(resumeId: string) {
    setAnalyzing(resumeId);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/candidate/resumes/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI analysis failed");

      setAnalyses((previous) => ({
        ...previous,
        [resumeId]: data.analysis,
      }));
      setMessage("AI resume analysis completed successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI analysis failed");
    } finally {
      setAnalyzing(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <a href="/candidate" className="text-sm font-medium text-blue-700 hover:underline">← Candidate Dashboard</a>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">CareerBridge AI</p>
          <h1 className="mt-2 text-3xl font-bold">AI Resume Analyzer</h1>
          <p className="mt-2 text-slate-600">Upload your resume, extract its content and get an AI-powered review.</p>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Upload your resume</h2>
          <p className="mt-1 text-sm text-slate-500">Supported formats: PDF, DOCX · Maximum size: 5 MB</p>

          <form onSubmit={handleUpload} className="mt-5 space-y-4">
            <input
              id="resume-file"
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="block w-full rounded-lg border border-slate-300 p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700"
            />
            {file && <p className="text-sm text-slate-600">Selected: {file.name}</p>}
            <button type="submit" disabled={uploading} className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
              {uploading ? "Uploading..." : "Upload Resume"}
            </button>
          </form>
          {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}
          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold">My Resumes</h2>
          {loading ? (
            <p className="mt-4 text-slate-500">Loading resumes...</p>
          ) : resumes.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
              No resume uploaded yet. Upload your first resume above.
            </div>
          ) : (
            <div className="mt-4 space-y-5">
              {resumes.map((resume) => {
                const analysis = analyses[resume.id];
                return (
                  <article key={resume.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">{resume.title || "My Resume"}</h3>
                      {resume.isPrimary && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Primary Resume</span>}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Uploaded: {new Date(resume.createdAt).toLocaleDateString()}</p>
                    <p className="mt-3 text-sm text-slate-600">
                      {resume.extractedText ? `${resume.extractedText.length} characters extracted successfully.` : "Text extraction pending."}
                    </p>

                    {resume.extractedText && (
                      <button
                        onClick={() => analyzeResume(resume.id)}
                        disabled={analyzing !== null}
                        className="mt-4 rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
                      >
                        {analyzing === resume.id ? "Analyzing with Gemini..." : "Analyze with AI"}
                      </button>
                    )}

                    {analysis && (
                      <div className="mt-6 space-y-5 border-t border-slate-200 pt-5">
                        <div className="flex flex-wrap items-center gap-5">
                          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 border-indigo-200">
                            <span className="text-3xl font-bold text-indigo-700">{analysis.score}</span>
                            <span className="text-xs text-slate-500">out of 100</span>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold">Resume Score</h4>
                            <p className="mt-1 text-sm text-slate-600">{analysis.summary}</p>
                            <p className="mt-2 text-xs text-slate-400">AI-generated general resume review, not a hiring prediction.</p>
                          </div>
                        </div>

                        {[
                          ["Skills Identified", analysis.skills],
                          ["Strengths", analysis.strengths],
                          ["Areas to Improve", analysis.weaknesses],
                          ["AI Suggestions", analysis.suggestions],
                          ["Sections Found", analysis.sectionsFound],
                        ].map(([heading, items]) => (
                          <div key={heading as string}>
                            <h4 className="font-semibold">{heading as string}</h4>
                            {(items as string[]).length ? (
                              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                                {(items as string[]).map((item, index) => <li key={index}>{item}</li>)}
                              </ul>
                            ) : (
                              <p className="mt-1 text-sm text-slate-500">No items identified.</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {resume.extractedText && (
                      <details className="mt-4">
                        <summary className="cursor-pointer text-sm font-semibold text-blue-700">View extracted text</summary>
                        <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-xs text-slate-700">{resume.extractedText}</pre>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
