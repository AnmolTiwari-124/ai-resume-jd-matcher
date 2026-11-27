// client/src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FileCheck2 } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                AI Resume–JD Evidence Matcher
              </p>
              <p className="text-xs text-slate-500">
                Transparent, evidence-verified job requirement analysis.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-600">
            <Link to="/dashboard" className="hover:text-indigo-600">
              Analyze
            </Link>
            <Link to="/history" className="hover:text-indigo-600">
              History
            </Link>
            <Link to="/about" className="hover:text-indigo-600">
              How It Works
            </Link>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            Privacy Notice: Resume and job description text are sent to Google Gemini for AI analysis. Reports are saved only when you click Save Report.
          </p>
          <p>&copy; {new Date().getFullYear()} AI Resume–JD Evidence Matcher</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

