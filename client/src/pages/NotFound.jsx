// client/src/pages/NotFound.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-sm space-y-4">
        <FileQuestion className="w-14 h-14 text-indigo-600 mx-auto" />
        <h1 className="text-4xl font-extrabold text-slate-900">404</h1>
        <p className="text-lg font-semibold text-slate-800">Page Not Found</p>
        <p className="text-sm text-slate-600">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Home</span>
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
          >
            Open Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

