// client/src/pages/Dashboard.jsx
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Upload,
  FileText,
  Trash2,
  Sparkles,
  AlertCircle,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { extractPdfText, analyzeResumeJD } from '../services/api';

const MAX_PDF_BYTES = 2 * 1024 * 1024; // 2 MB
const MIN_TEXT_CHARS = 50;
const MAX_RESUME_CHARS = 30000;
const MAX_JD_CHARS = 20000;

const SAMPLE_JD_PLACEHOLDER = `Paste the target job description here...

Example:
We are looking for a Junior Full-Stack Developer with experience in React.js, Node.js, Express, and MongoDB.
Responsibilities:
- Build responsive web interfaces using React and Tailwind CSS
- Design RESTful APIs with Node.js and Express
- Work with MongoDB and Mongoose schemas`;

const Dashboard = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePdfFile = async (file) => {
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are supported.');
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      toast.error('PDF file size must be 2 MB or less.');
      return;
    }

    setErrorMsg('');
    setIsExtracting(true);
    try {
      const data = await extractPdfText(file);
      if (data.success && data.text) {
        setResumeText(data.text);
        setUploadedFileName(file.name);
        toast.success('PDF text extracted. You can review and edit it below.');
      } else {
        toast.error(data.message || 'Failed to extract PDF text.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not extract text from PDF.';
      toast.error(msg);
      setErrorMsg(msg);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handlePdfFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handlePdfFile(file);
  };

  const handleRemovePdf = () => {
    setUploadedFileName('');
    setResumeText('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateInputs = () => {
    const trimmedResume = resumeText.trim();
    const trimmedJd = jdText.trim();

    if (trimmedResume.length < MIN_TEXT_CHARS) {
      return `Resume text must be at least ${MIN_TEXT_CHARS} characters.`;
    }
    if (trimmedResume.length > MAX_RESUME_CHARS) {
      return `Resume text cannot exceed ${MAX_RESUME_CHARS.toLocaleString()} characters.`;
    }
    if (trimmedJd.length < MIN_TEXT_CHARS) {
      return `Job description must be at least ${MIN_TEXT_CHARS} characters.`;
    }
    if (trimmedJd.length > MAX_JD_CHARS) {
      return `Job description cannot exceed ${MAX_JD_CHARS.toLocaleString()} characters.`;
    }
    return null;
  };

  const handleAnalyze = async () => {
    if (isAnalyzing) return;

    const validationError = validateInputs();
    if (validationError) {
      setErrorMsg(validationError);
      toast.error(validationError);
      return;
    }

    setErrorMsg('');
    setIsAnalyzing(true);
    try {
      const res = await analyzeResumeJD({
        resumeText: resumeText.trim(),
        jdText: jdText.trim(),
      });

      if (res.success && res.data) {
        const payload = {
          analysis: res.data,
          resumeText: resumeText.trim(),
          jdText: jdText.trim(),
          isSaved: false,
        };
        sessionStorage.setItem('latestAnalysis', JSON.stringify(payload));
        toast.success('Analysis complete!');
        navigate('/results', { state: payload });
      } else {
        throw new Error(res.message || 'Analysis failed.');
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Failed to analyze resume and job description.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 min-w-0">
      <div className="mb-8 min-w-0">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 break-words">
          Analysis Dashboard
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1 break-words">
          Upload your PDF resume or paste text, add the job description, and run an evidence-verified match analysis.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start space-x-3 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm min-w-0 break-words"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <span className="min-w-0 break-words">{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full min-w-0">
        {/* Resume Panel */}
        <section className="w-full min-w-0 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4 min-w-0">
            <div className="flex items-center space-x-2 min-w-0">
              <FileText className="w-5 h-5 shrink-0 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-900 truncate">Candidate Resume</h2>
            </div>
            {resumeText && (
              <button
                type="button"
                onClick={handleRemovePdf}
                className="shrink-0 inline-flex items-center space-x-1 text-xs font-medium text-slate-500 hover:text-red-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* PDF Drag & Drop */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full min-w-0 cursor-pointer border-2 border-dashed rounded-xl p-4 sm:p-5 text-center transition-colors mb-4 ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload PDF resume"
            />
            {isExtracting ? (
              <div className="flex flex-col items-center space-y-2 text-indigo-600">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-sm font-medium">Extracting text from PDF...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-1.5">
                <Upload className="w-6 h-6 text-indigo-600" />
                <p className="text-sm font-medium text-slate-700 break-words">
                  Drag & drop a PDF resume, or <span className="text-indigo-600 underline">browse</span>
                </p>
                <p className="text-xs text-slate-500">PDF only • Max size 2 MB</p>
              </div>
            )}
          </div>

          {uploadedFileName && (
            <div className="mb-3 flex items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 px-3 py-2 rounded-lg text-xs min-w-0">
              <span className="font-medium text-indigo-800 truncate min-w-0">
                Uploaded: {uploadedFileName}
              </span>
              <button
                type="button"
                onClick={handleRemovePdf}
                className="text-indigo-700 hover:text-red-600 font-medium shrink-0"
              >
                Remove PDF
              </button>
            </div>
          )}

          <label htmlFor="resume-textarea" className="text-xs font-medium text-slate-600 mb-1.5">
            Resume Text (paste or edit extracted text)
          </label>
          <textarea
            id="resume-textarea"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text here or upload a PDF above..."
            rows={14}
            maxLength={MAX_RESUME_CHARS}
            className="w-full min-w-0 flex-grow rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
          />
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span>Minimum {MIN_TEXT_CHARS} characters</span>
            <span>
              {resumeText.length.toLocaleString()} / {MAX_RESUME_CHARS.toLocaleString()}
            </span>
          </div>
        </section>

        {/* Job Description Panel */}
        <section className="w-full min-w-0 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4 min-w-0">
            <div className="flex items-center space-x-2 min-w-0">
              <Sparkles className="w-5 h-5 shrink-0 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-900 truncate">Job Description</h2>
            </div>
            {jdText && (
              <button
                type="button"
                onClick={() => setJdText('')}
                className="shrink-0 inline-flex items-center space-x-1 text-xs font-medium text-slate-500 hover:text-red-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <label htmlFor="jd-textarea" className="text-xs font-medium text-slate-600 mb-1.5">
            Target Job Description
          </label>
          <textarea
            id="jd-textarea"
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder={SAMPLE_JD_PLACEHOLDER}
            rows={19}
            maxLength={MAX_JD_CHARS}
            className="w-full min-w-0 flex-grow rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
          />
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span>Minimum {MIN_TEXT_CHARS} characters</span>
            <span>
              {jdText.length.toLocaleString()} / {MAX_JD_CHARS.toLocaleString()}
            </span>
          </div>
        </section>
      </div>

      {/* Privacy Notice + Analyze Button */}
      <div className="mt-6 w-full min-w-0 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3 text-xs sm:text-sm text-slate-600 min-w-0">
          <ShieldAlert className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
          <p className="min-w-0 break-words">
            Your resume and job description are sent to Google Gemini for AI analysis. Reports are not saved unless you explicitly click Save Report.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={isAnalyzing || isExtracting}
          className="w-full md:w-auto shrink-0 inline-flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-7 py-3.5 rounded-xl font-semibold transition-colors shadow-sm"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing Evidence...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Analyze Match</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Dashboard;

