// client/src/pages/LandingPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  FileSearch,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  XCircle,
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="space-y-20 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-600 via-indigo-700 to-indigo-800 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur px-3.5 py-1.5 rounded-full text-xs font-medium text-indigo-100 mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Evidence-First AI Resume Analysis</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6">
            AI Resume–JD Evidence Matcher
          </h1>
          <p className="text-lg sm:text-xl text-indigo-100 max-w-3xl mx-auto mb-10 leading-relaxed">
            Compare your resume against any job description with transparent, quote-verified AI analysis.
            Discover matched requirements, weak mentions, hidden strengths, and honest ATS improvements—without fabricating experience.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-white text-indigo-700 px-7 py-3.5 rounded-xl font-semibold hover:bg-indigo-50 transition-colors shadow-lg"
            >
              <span>Analyze Resume</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/about"
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl font-semibold border border-white/30 text-white hover:bg-white/10 transition-colors"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">How It Works</h2>
          <p className="text-slate-600">
            Four transparent steps from PDF or pasted text to an evidence-verified match report.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Upload or Paste Resume',
              desc: 'Upload a PDF (up to 2 MB) to extract and edit text, or paste your resume directly.',
            },
            {
              step: '02',
              title: 'Add Job Description',
              desc: 'Paste the target job description so the AI can extract key technical and experience requirements.',
            },
            {
              step: '03',
              title: 'AI + Evidence Check',
              desc: 'Google Gemini evaluates each requirement, and our server verifies every quoted snippet against your resume.',
            },
            {
              step: '04',
              title: 'Review & Save Report',
              desc: 'Inspect your JD Match Estimate, filter gaps, copy honest suggestions, and save reports when ready.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <span className="inline-block text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md mb-4">
                STEP {item.step}
              </span>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Key Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">Key Features</h2>
          <p className="text-slate-600">
            Built for honesty, verifiability, and clarity during job applications.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <ShieldCheck className="w-8 h-8 text-indigo-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Server-Side Evidence Verification
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every AI-cited quote is checked verbatim against your actual resume text. Unverified or hallucinated quotes are automatically discarded.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <FileSearch className="w-8 h-8 text-indigo-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Transparent JD Match Estimate
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Calculated deterministically on our backend using a clear formula—never guessed by an LLM and never misrepresented as an official ATS score.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <FileText className="w-8 h-8 text-indigo-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Safe In-Memory PDF Extraction
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              PDFs are validated by MIME type and file signature, parsed in memory without disk storage, and editable before analysis.
            </p>
          </div>
        </div>
      </section>

      {/* Evidence-Based Matching Explanation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            Four-Category Evidence Classification
          </h2>
          <p className="text-slate-600 mb-8 max-w-3xl">
            Instead of a vague percentage, every job requirement is classified into one of four transparent categories:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mb-2" />
              <h3 className="font-semibold text-emerald-900 mb-1">Matched (1.0 pt)</h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Explicitly mentioned and backed by meaningful project or work experience evidence.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
              <AlertTriangle className="w-6 h-6 text-amber-600 mb-2" />
              <h3 className="font-semibold text-amber-900 mb-1">Weak (0.5 pt)</h3>
              <p className="text-xs text-amber-800 leading-relaxed">
                Keyword is listed in the resume, but lacks supporting project or role context.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200">
              <Eye className="w-6 h-6 text-blue-600 mb-2" />
              <h3 className="font-semibold text-blue-900 mb-1">Hidden (0.5 pt)</h3>
              <p className="text-xs text-blue-800 leading-relaxed">
                Underlying capability is evidenced in your experience, even if the exact JD keyword is missing.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-red-50 border border-red-200">
              <XCircle className="w-6 h-6 text-red-600 mb-2" />
              <h3 className="font-semibold text-red-900 mb-1">Missing (0.0 pt)</h3>
              <p className="text-xs text-red-800 leading-relaxed">
                No verified supporting evidence exists in the resume. Honest next steps are suggested.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Explanation */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 text-indigo-300 text-sm font-medium">
              <Lock className="w-4 h-4" />
              <span>Privacy & Data Handling</span>
            </div>
            <h2 className="text-2xl font-bold">You control what gets saved</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your resume and job description are sent to Google Gemini solely to perform the analysis.
              Uploaded PDFs are never saved on disk, and analysis reports are stored in MongoDB only when you explicitly click <strong>Save Report</strong>.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="shrink-0 bg-indigo-500 hover:bg-indigo-400 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            Start Free Analysis
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
