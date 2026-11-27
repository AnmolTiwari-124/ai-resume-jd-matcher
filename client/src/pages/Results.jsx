// client/src/pages/Results.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  AlertTriangle,
  XCircle,
  ArrowLeft,
  Loader2,
  Lightbulb,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getReportById, saveReport } from '../services/api';

const STATUS_CONFIG = {
  Matched: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    border: 'border-l-emerald-500',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  Weak: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    border: 'border-l-amber-500',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  Hidden: {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    border: 'border-l-blue-600',
    icon: Eye,
    iconColor: 'text-blue-600',
  },
  Missing: {
    badge: 'bg-red-100 text-red-800 border-red-200',
    border: 'border-l-red-500',
    icon: XCircle,
    iconColor: 'text-red-600',
  },
};

const Results = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [reportData, setReportData] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [copiedIndex, setCopiedIndex] = useState(null);

  useEffect(() => {
    if (id) {
      setLoading(true);
      setError('');
      getReportById(id)
        .then((res) => {
          if (res.success && res.data) {
            setReportData(res.data);
            setResumeText(res.data.resumeText || '');
            setJdText(res.data.jdText || '');
            setIsSaved(true);
          } else {
            setError('Report not found.');
          }
        })
        .catch((err) => {
          setError(err.response?.data?.message || 'Failed to load saved report.');
        })
        .finally(() => setLoading(false));
    } else {
      const statePayload = location.state;
      if (statePayload?.analysis) {
        setReportData(statePayload.analysis);
        setResumeText(statePayload.resumeText || '');
        setJdText(statePayload.jdText || '');
        setIsSaved(Boolean(statePayload.isSaved));
      } else {
        const cached = sessionStorage.getItem('latestAnalysis');
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            setReportData(parsed.analysis);
            setResumeText(parsed.resumeText || '');
            setJdText(parsed.jdText || '');
            setIsSaved(Boolean(parsed.isSaved));
          } catch {
            setError('No analysis results available.');
          }
        } else {
          setError('No analysis results found. Please run an analysis first.');
        }
      }
      setLoading(false);
    }
  }, [id, location.state]);

  const counts = useMemo(() => {
    if (!reportData?.requirements) {
      return { total: 0, matched: 0, weak: 0, hidden: 0, missing: 0 };
    }
    if (reportData.summaryCounts) return reportData.summaryCounts;
    const reqs = reportData.requirements;
    return {
      total: reqs.length,
      matched: reqs.filter((r) => r.status === 'Matched').length,
      weak: reqs.filter((r) => r.status === 'Weak').length,
      hidden: reqs.filter((r) => r.status === 'Hidden').length,
      missing: reqs.filter((r) => r.status === 'Missing').length,
    };
  }, [reportData]);

  const filteredRequirements = useMemo(() => {
    if (!reportData?.requirements) return [];
    if (activeFilter === 'All') return reportData.requirements;
    return reportData.requirements.filter((r) => r.status === activeFilter);
  }, [reportData, activeFilter]);

  const handleCopySuggestion = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      toast.success('Suggestion copied to clipboard');
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      toast.error('Failed to copy suggestion');
    }
  };

  const handleSaveReport = async () => {
    if (isSaved || isSaving || !reportData) return;
    setIsSaving(true);
    try {
      const res = await saveReport({
        jobTitle: reportData.jobTitle || 'Untitled Role',
        resumeText,
        jdText,
        matchPercentage: reportData.matchPercentage,
        requirements: reportData.requirements,
        summaryCounts: counts,
        overallSummary: reportData.overallSummary,
        strengths: reportData.strengths || [],
        skillGaps: reportData.skillGaps || [],
        improvementPriorities: reportData.improvementPriorities || [],
        generalSuggestions: reportData.generalSuggestions || [],
      });

      if (res.success && res.data?._id) {
        setIsSaved(true);
        sessionStorage.removeItem('latestAnalysis');
        toast.success('Report saved to History!');
        navigate(`/results/${res.data._id}`, { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save report.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="h-28 bg-slate-200 animate-pulse rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-24 bg-slate-200 animate-pulse rounded-xl" />
          ))}
        </div>
        <div className="h-48 bg-slate-200 animate-pulse rounded-2xl" />
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Results Unavailable</h2>
          <p className="text-sm text-slate-600 mb-6">{error}</p>
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go to Analysis Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const score = reportData.matchPercentage ?? 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 min-w-0">
      {/* Header Card */}
      <div className="w-full min-w-0 bg-white rounded-2xl border border-slate-200 p-4 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 min-w-0">
          <Link
            to={id ? '/history' : '/dashboard'}
            className="inline-flex items-center space-x-1.5 text-xs font-medium text-indigo-600 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{id ? 'Back to History' : 'Back to Dashboard'}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 break-words">
            {reportData.jobTitle || 'Role Analysis'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl break-words">{reportData.overallSummary}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
          {/* Score Visualization */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl px-6 py-4 text-center min-w-[170px]">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
              JD Match Estimate
            </p>
            <p className="text-4xl font-extrabold text-indigo-700 mt-1">{score}%</p>
            <div className="w-full bg-indigo-200 rounded-full h-2 mt-2 overflow-hidden">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveReport}
            disabled={isSaved || isSaving}
            className={`inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl font-semibold text-sm transition-colors ${
              isSaved
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>Report Saved</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4" />
                <span>Save Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium text-slate-500">Total Requirements</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{counts.total}</p>
        </div>
        <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-4">
          <p className="text-xs font-medium text-emerald-700">Matched</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{counts.matched}</p>
        </div>
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
          <p className="text-xs font-medium text-amber-700">Weak</p>
          <p className="text-2xl font-bold text-amber-900 mt-1">{counts.weak}</p>
        </div>
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
          <p className="text-xs font-medium text-blue-700">Hidden</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">{counts.hidden}</p>
        </div>
        <div className="bg-red-50 rounded-xl border border-red-200 p-4 col-span-2 md:col-span-1">
          <p className="text-xs font-medium text-red-700">Missing</p>
          <p className="text-2xl font-bold text-red-900 mt-1">{counts.missing}</p>
        </div>
      </div>

      {/* Requirement Filters */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">Requirement Breakdown</h2>
          <div className="flex flex-wrap gap-2">
            {['All', 'Matched', 'Weak', 'Hidden', 'Missing'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setActiveFilter(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeFilter === status
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {filteredRequirements.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            No requirements match the selected filter ({activeFilter}).
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredRequirements.map((req, idx) => {
              const cfg = STATUS_CONFIG[req.status] || STATUS_CONFIG.Missing;
              const Icon = cfg.icon;
              return (
                <article
                  key={`${req.name}-${idx}`}
                  className={`bg-white rounded-2xl border border-slate-200 border-l-4 ${cfg.border} p-6 shadow-sm space-y-4`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5">
                      <Icon className={`w-5 h-5 shrink-0 ${cfg.iconColor}`} />
                      <h3 className="text-lg font-semibold text-slate-900">{req.name}</h3>
                    </div>
                    <div className="flex items-center space-x-2">
                      {req.evidenceType && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium capitalize">
                          {req.evidenceType}
                        </span>
                      )}
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-semibold border ${cfg.badge}`}
                      >
                        {req.status}
                      </span>
                    </div>
                  </div>

                  {req.description && (
                    <p className="text-sm text-slate-600">{req.description}</p>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                        Verified Resume Evidence
                      </p>
                      {req.evidence ? (
                        <blockquote className="text-sm text-slate-800 italic">
                          &ldquo;{req.evidence}&rdquo;
                        </blockquote>
                      ) : (
                        <p className="text-sm text-slate-500">
                          No verbatim supporting evidence found in resume.
                        </p>
                      )}
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                        AI Reasoning
                      </p>
                      <p className="text-sm text-slate-700">{req.reason}</p>
                    </div>
                  </div>

                  {req.suggestion && (
                    <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700 mb-0.5">
                          Honest Improvement Suggestion
                        </p>
                        <p className="text-sm text-slate-800">{req.suggestion}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopySuggestion(req.suggestion, idx)}
                        className="shrink-0 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 text-xs font-medium hover:bg-indigo-50"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Suggestion</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-3">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-900">Resume Strengths</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {(reportData.strengths || []).length > 0 ? (
              reportData.strengths.map((item, i) => <li key={i}>{item}</li>)
            ) : (
              <li className="list-none text-slate-500 -ml-5">No strengths listed.</li>
            )}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-semibold text-slate-900">Skill Gaps</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {(reportData.skillGaps || []).length > 0 ? (
              reportData.skillGaps.map((item, i) => <li key={i}>{item}</li>)
            ) : (
              <li className="list-none text-slate-500 -ml-5">No major skill gaps identified.</li>
            )}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-3">
            <Target className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-semibold text-slate-900">Improvement Priorities</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {(reportData.improvementPriorities || []).length > 0 ? (
              reportData.improvementPriorities.map((item, i) => <li key={i}>{item}</li>)
            ) : (
              <li className="list-none text-slate-500 -ml-5">No priorities listed.</li>
            )}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-3">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-slate-900">General ATS Suggestions</h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {(reportData.generalSuggestions || []).length > 0 ? (
              reportData.generalSuggestions.map((item, i) => <li key={i}>{item}</li>)
            ) : (
              <li className="list-none text-slate-500 -ml-5">No general suggestions listed.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Results;

