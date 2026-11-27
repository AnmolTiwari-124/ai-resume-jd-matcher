// client/src/pages/History.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Calendar,
  Eye,
  FileSearch,
  Trash2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { getReports, deleteReport } from '../services/api';

const History = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getReports();
      if (res.success) {
        setReports(res.data || []);
      } else {
        setError(res.message || 'Failed to load reports.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch saved reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await deleteReport(id);
      if (res.success) {
        setReports((prev) => prev.filter((r) => r._id !== id));
        toast.success('Report deleted');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete report');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
        <div className="h-10 w-56 bg-slate-200 animate-pulse rounded-lg" />
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-28 bg-slate-200 animate-pulse rounded-2xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-red-200 p-8 shadow-sm space-y-4">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h2 className="text-lg font-semibold text-slate-900">Could not load history</h2>
          <p className="text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={fetchReports}
            className="inline-flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Saved Reports</h1>
          <p className="text-slate-600 text-sm mt-1">
            Reports explicitly saved from this browser are listed below.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
        >
          New Analysis
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <FileSearch className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900 mb-1">No saved reports yet</h2>
          <p className="text-sm text-slate-500 mb-6">
            Run a resume-JD analysis and click &ldquo;Save Report&rdquo; to keep it here.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            Analyze a Resume
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {report.jobTitle || 'Untitled Role'}
                  </h2>
                  <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {report.matchPercentage}% JD Match Estimate
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                  </span>
                  {report.summaryCounts && (
                    <span className="flex flex-wrap gap-2">
                      <span className="text-emerald-700 font-medium">
                        {report.summaryCounts.matched} Matched
                      </span>
                      <span>•</span>
                      <span className="text-amber-700 font-medium">
                        {report.summaryCounts.weak} Weak
                      </span>
                      <span>•</span>
                      <span className="text-blue-700 font-medium">
                        {report.summaryCounts.hidden} Hidden
                      </span>
                      <span>•</span>
                      <span className="text-red-700 font-medium">
                        {report.summaryCounts.missing} Missing
                      </span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <Link
                  to={`/results/${report._id}`}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Report</span>
                </Link>

                {confirmDeleteId === report._id ? (
                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      disabled={deletingId === report._id}
                      onClick={() => handleDelete(report._id)}
                      className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                    >
                      {deletingId === report._id ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(report._id)}
                    className="inline-flex items-center space-x-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:text-red-600 hover:border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;

