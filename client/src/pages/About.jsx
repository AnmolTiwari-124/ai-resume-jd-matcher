// client/src/pages/About.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ShieldCheck, Lock, AlertCircle } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-3">How It Works</h1>
        <p className="text-slate-600 leading-relaxed">
          AI Resume–JD Evidence Matcher is designed to give job seekers an honest, verifiable breakdown of how their resume aligns with a job description.
        </p>
      </div>

      {/* Matching Mechanism */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-indigo-600">
          <ShieldCheck className="w-6 h-6" />
          <h2 className="text-xl font-bold text-slate-900">Evidence Verification Engine</h2>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Large Language Models can occasionally hallucinate quotes. To prevent this, our backend runs a deterministic <strong>Evidence Verification Engine</strong> after Google Gemini returns its structured JSON:
        </p>
        <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1.5">
          <li>Every cited evidence quote is normalized (case-insensitive, collapsed whitespace) and checked verbatim against your resume text only.</li>
          <li>Quotes invented by the AI or copied from the job description are rejected.</li>
          <li>If evidence cannot be verified in the resume, the requirement is downgraded to <strong>Missing</strong> with empty evidence.</li>
        </ul>
      </section>

      {/* Status Definitions */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Requirement Status Definitions</h2>
        <div className="space-y-3 text-sm text-slate-700">
          <p>
            <strong className="text-emerald-700">Matched (Weight: 1.0):</strong> The requirement is explicitly mentioned and supported by meaningful project or work experience evidence.
          </p>
          <p>
            <strong className="text-amber-700">Weak (Weight: 0.5):</strong> The keyword is mentioned (e.g., in a skills section), but lacks supporting project or experience context.
          </p>
          <p>
            <strong className="text-blue-700">Hidden (Weight: 0.5):</strong> The resume shows credible evidence of the underlying capability, even though the exact JD keyword is absent.
          </p>
          <p>
            <strong className="text-red-700">Missing (Weight: 0.0):</strong> No verified supporting evidence exists in the resume.
          </p>
        </div>
      </section>

      {/* Score Formula */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-indigo-600">
          <Calculator className="w-6 h-6" />
          <h2 className="text-xl font-bold text-slate-900">JD Match Estimate Formula</h2>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          The score is always calculated deterministically on the backend—never by the AI model:
        </p>
        <div className="bg-slate-900 text-indigo-200 rounded-xl p-4 font-mono text-xs sm:text-sm">
          JD Match Estimate = Math.round(((Matched * 1 + Weak * 0.5 + Hidden * 0.5 + Missing * 0) / Total Requirements) * 100)
        </div>
        <p className="text-xs text-slate-500">
          Note: This is a transparent JD Match Estimate for self-evaluation, not an official third-party ATS score.
        </p>
      </section>

      {/* Limitations & Privacy */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-indigo-600">
          <Lock className="w-6 h-6" />
          <h2 className="text-xl font-bold text-slate-900">Privacy & Limitations</h2>
        </div>
        <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
          <p>
            <strong>AI Processing:</strong> Resume and job description text are transmitted to the Google Gemini API during analysis.
          </p>
          <p>
            <strong>Browser Identification:</strong> Saved reports are scoped to a random UUID stored in your browser&apos;s <code>localStorage</code> and sent via the <code>X-Browser-ID</code> header. This is a lightweight convenience identifier, not user authentication or a security boundary.
          </p>
          <p className="flex items-start space-x-2 text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200 mt-3">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Scanned/image-only PDFs without selectable text cannot be parsed. Always review extracted PDF text before running an analysis.
            </span>
          </p>
        </div>
      </section>

      <div className="text-center">
        <Link
          to="/dashboard"
          className="inline-flex items-center bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700"
        >
          Try the Analyzer
        </Link>
      </div>
    </div>
  );
};

export default About;

