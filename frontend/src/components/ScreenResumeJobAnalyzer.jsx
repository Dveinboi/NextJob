import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  FileText,
  Briefcase,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Upload,
  Copy,
  Check,
  RefreshCw,
  Search,
  ExternalLink,
  ChevronDown,
  Award,
  Zap,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  TrendingUp,
  Sliders,
  Send
} from 'lucide-react';

export default function ScreenResumeJobAnalyzer({
  initialJob = null,
  onApplyJob,
  onBack
}) {
  const { user, profile } = useAuth();

  // Selection states
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(initialJob);
  const [jobSearch, setJobSearch] = useState('');
  const [isJobDropdownOpen, setIsJobDropdownOpen] = useState(false);

  // Resume source state: 'profile' | 'upload' | 'text'
  const [resumeSource, setResumeSource] = useState(
    profile?.resume_file_name || profile?.resume_url ? 'profile' : 'upload'
  );
  const [uploadedFile, setUploadedFile] = useState(null);
  const [rawResumeText, setRawResumeText] = useState('');

  // Analysis status & results
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');
  const [analysisData, setAnalysisData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [highlightFilter, setHighlightFilter] = useState('all'); // 'all' | 'matched' | 'missing'

  // Fetch candidate's active jobs to choose from
  useEffect(() => {
    api.getJobs({ limit: 50 })
      .then((res) => {
        if (res.success && res.data) {
          setJobs(res.data);
          if (!selectedJob && res.data.length > 0) {
            setSelectedJob(res.data[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialJob) {
      setSelectedJob(initialJob);
    }
  }, [initialJob]);

  // Handle file drop / select
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setErrorMsg('');
    }
  };

  // Run AI analysis
  const handleAnalyze = async () => {
    if (!selectedJob) {
      setErrorMsg('Please select a target job opening to compare against.');
      return;
    }

    if (resumeSource === 'upload' && !uploadedFile) {
      setErrorMsg('Please upload a resume file (PDF, TXT, DOCX).');
      return;
    }

    if (resumeSource === 'text' && !rawResumeText.trim()) {
      setErrorMsg('Please paste your resume text before running analysis.');
      return;
    }

    setErrorMsg('');
    setAnalyzing(true);
    setAnalysisStep('Reading document & extracting keywords...');

    const stepTimer1 = setTimeout(() => {
      setAnalysisStep('Evaluating ATS keyword coverage with Gemini 3.5...');
    }, 1200);

    const stepTimer2 = setTimeout(() => {
      setAnalysisStep('Generating quantifiable bullet improvements...');
    }, 2800);

    try {
      let res;
      const canonicalScore = selectedJob?.match?.overall || selectedJob?.match?.matchScore || selectedJob?.matchScore || null;
      const canonicalSkills = selectedJob?.match?.skillsMatch || null;

      if (resumeSource === 'upload' && uploadedFile) {
        const formData = new FormData();
        formData.append('resume', uploadedFile);
        formData.append('job_id', selectedJob.id);
        if (canonicalScore) formData.append('canonical_match_score', canonicalScore);
        if (canonicalSkills) formData.append('skills_match', canonicalSkills);
        res = await api.analyzeResumeVsJob(formData, true);
      } else if (resumeSource === 'profile') {
        res = await api.analyzeResumeVsJob({
          job_id: selectedJob.id,
          use_profile_resume: true,
          canonical_match_score: canonicalScore,
          skills_match: canonicalSkills,
        });
      } else {
        res = await api.analyzeResumeVsJob({
          job_id: selectedJob.id,
          resume_text: rawResumeText,
          canonical_match_score: canonicalScore,
          skills_match: canonicalSkills,
        });
      }

      if (res.success && res.data?.analysis) {
        setAnalysisData(res.data);
      } else {
        setErrorMsg(res.message || 'Analysis could not be completed. Please try again.');
      }
    } catch (err) {
      setErrorMsg('Failed to run AI comparison. Please ensure your backend is reachable.');
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setAnalyzing(false);
      setAnalysisStep('');
    }
  };

  // Copy improved bullet to clipboard
  const handleCopySuggestion = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  const filteredJobs = jobs.filter((j) =>
    (j.title + ' ' + (j.company || '') + ' ' + (j.location || ''))
      .toLowerCase()
      .includes(jobSearch.toLowerCase())
  );

  const analysis = analysisData?.analysis;

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-300">
      {/* Top Banner / Breadcrumb */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-spin" style={{ animationDuration: '4s' }} />
              <span>AI ATS Match & Improvement Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Resume vs Job Description Analyzer
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium">
              Inspect side-by-side keyword overlap, detect missing qualifications, and receive AI-crafted ATS bullet rewrites before submitting your application.
            </p>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="self-start md:self-auto px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/10"
            >
              ← Back to Jobs
            </button>
          )}
        </div>
      </div>

      {/* Control Strip: Job Selector & Resume Source */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Job Selector */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center space-x-1.5">
              <Briefcase className="w-3.5 h-3.5 text-blue-600" />
              <span>1. Target Job Opening</span>
            </label>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsJobDropdownOpen(!isJobDropdownOpen)}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition-all text-left"
              >
                {selectedJob ? (
                  <div className="min-w-0 pr-2">
                    <div className="font-black text-sm text-slate-900 dark:text-white truncate">
                      {selectedJob.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {selectedJob.company} • {selectedJob.location || 'Remote'} • {selectedJob.experience_level || '0-2 Yrs'}
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 font-semibold">
                    Select a job to compare...
                  </span>
                )}
                <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
              </button>

              {/* Job Dropdown Menu */}
              {isJobDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl z-40 p-2 space-y-2 max-h-72 overflow-y-auto">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search jobs..."
                      value={jobSearch}
                      onChange={(e) => setJobSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white border-0 outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-1">
                    {filteredJobs.map((j) => (
                      <button
                        key={j.id}
                        type="button"
                        onClick={() => {
                          setSelectedJob(j);
                          setIsJobDropdownOpen(false);
                        }}
                        className={`w-full p-2.5 rounded-xl text-left text-xs transition-colors flex items-center justify-between ${
                          selectedJob?.id === j.id
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <div className="truncate pr-2">
                          <p className="font-bold truncate">{j.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {j.company} • {j.location || 'Remote'}
                          </p>
                        </div>
                        {selectedJob?.id === j.id && <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. Resume Selector */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              <span>2. Resume Source</span>
            </label>

            {/* Toggle Buttons */}
            <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setResumeSource('profile')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all text-center ${
                  resumeSource === 'profile'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Profile Resume
              </button>
              <button
                type="button"
                onClick={() => setResumeSource('upload')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all text-center ${
                  resumeSource === 'upload'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setResumeSource('text')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all text-center ${
                  resumeSource === 'text'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Paste Text
              </button>
            </div>

            {/* Source Input Body */}
            {resumeSource === 'profile' && (
              <div className="p-3 bg-blue-50/60 dark:bg-blue-950/30 rounded-2xl border border-blue-200/60 dark:border-blue-800/40 text-xs flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                    {profile?.resume_file_name || profile?.resume_name || 'Active Profile Resume'}
                  </span>
                </div>
                <span className="text-[11px] text-blue-700 dark:text-blue-300 font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900">
                  Ready
                </span>
              </div>
            )}

            {resumeSource === 'upload' && (
              <div className="relative">
                <label className="flex flex-col items-center justify-center p-3.5 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl hover:border-blue-500 bg-slate-50/60 dark:bg-slate-800/40 cursor-pointer transition-colors">
                  <div className="flex items-center space-x-2">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                      {uploadedFile ? uploadedFile.name : 'Select or drop PDF / Word resume'}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.txt,.docx,.doc"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {resumeSource === 'text' && (
              <textarea
                rows={2}
                placeholder="Paste plain text of resume here..."
                value={rawResumeText}
                onChange={(e) => setRawResumeText(e.target.value)}
                className="w-full p-2.5 text-xs rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-white"
              />
            )}
          </div>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Trigger Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Analyzed against required skills, keyword density, and seniority parameters.</span>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing}
            className={`w-full sm:w-auto px-6 py-3 rounded-2xl font-black text-xs transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer ${
              analyzing
                ? 'bg-slate-400 text-white cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-blue-500/25 hover:-translate-y-0.5'
            }`}
          >
            {analyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{analysisStep || 'Analyzing Document...'}</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Run AI Match Analysis</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Analysis Results View */}
      {analysis && (
        <div className="space-y-6">
          {/* Top Scorecard Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Overall Match Score Dial */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100 dark:text-slate-800"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={
                      analysis.matchScore >= 60
                        ? 'text-emerald-500'
                        : analysis.matchScore >= 45
                        ? 'text-amber-500'
                        : 'text-rose-500'
                    }
                    strokeDasharray={`${analysis.matchScore || 0}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-sm font-black text-slate-900 dark:text-white">
                  {analysis.matchScore}%
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Overall ATS Score
                </p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {analysis.fitLevel || (analysis.matchScore >= 75 ? 'Strong Fit' : 'Moderate Match')}
                </p>
              </div>
            </div>

            {/* 2. Keyword Coverage */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-slate-500 uppercase tracking-wider text-[11px]">
                  Keyword Coverage
                </span>
                <span className="font-black text-blue-600">
                  {analysis.coverage?.keywordCoveragePercent || 0}%
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${analysis.coverage?.keywordCoveragePercent || 0}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 font-medium truncate">
                {analysis.skillsAnalysis?.matched?.length || 0} of{' '}
                {(analysis.skillsAnalysis?.matched?.length || 0) +
                  (analysis.skillsAnalysis?.missing?.length || 0)}{' '}
                skills matched
              </p>
            </div>

            {/* 3. Experience Alignment */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1.5">
              <span className="font-black text-slate-500 uppercase tracking-wider text-[11px]">
                Seniority & Experience
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-2">
                {analysis.coverage?.experienceFit || 'Aligned with job requirements'}
              </p>
            </div>

            {/* 4. Impact Quantification Score */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-slate-500 uppercase tracking-wider text-[11px]">
                  Quantified Impact
                </span>
                <span className="font-black text-indigo-600">
                  {analysis.coverage?.quantifiedImpactScore || 65}%
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${analysis.coverage?.quantifiedImpactScore || 65}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Measures metrics & % results
              </p>
            </div>
          </div>

          {/* AI Executive Summary Callout */}
          <div className="bg-slate-50 dark:bg-slate-850 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 flex items-start space-x-4">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Executive ATS Assessment
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-bold">
                  {analysis.source || 'AI Engine'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {analysis.summary}
              </p>
            </div>
          </div>

          {/* SIDE-BY-SIDE SPLIT WORKBENCH */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LEFT COLUMN: Parsed Candidate Resume */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    Candidate Resume
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400 font-semibold truncate max-w-[180px]">
                  {analysisData.resumeSource}
                </span>
              </div>

              {/* Interactive Highlight Filter Strip */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-bold text-slate-400 mr-1">Highlight:</span>
                <button
                  type="button"
                  onClick={() => setHighlightFilter('all')}
                  className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                    highlightFilter === 'all'
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setHighlightFilter('matched')}
                  className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                    highlightFilter === 'matched'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  Matched ({analysis.skillsAnalysis?.matched?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setHighlightFilter('missing')}
                  className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                    highlightFilter === 'missing'
                      ? 'bg-rose-600 text-white'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  Missing ({analysis.skillsAnalysis?.missing?.length || 0})
                </button>
              </div>

              {/* Document Text Body with Highlight Badges */}
              <div className="flex-1 min-h-[300px] max-h-[500px] overflow-y-auto p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-mono">
                {analysisData.resumeText}
              </div>

              {/* Matched Keywords Tags Found */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[11px] font-black uppercase text-slate-400">
                  Extracted Keywords In Resume
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(analysis.highlightedKeywords || [])
                    .filter((k) => k.type === 'matched')
                    .map((item, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[11px] border border-emerald-200 dark:border-emerald-800"
                      >
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>{item.keyword}</span>
                        {item.count > 1 && (
                          <span className="text-[10px] opacity-75 font-normal">×{item.count}</span>
                        )}
                      </span>
                    ))}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Target Job Description & Requirements */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    Job Description & Criteria
                  </h3>
                </div>
                <span className="text-[11px] text-blue-600 font-bold">
                  {selectedJob.company}
                </span>
              </div>

              {/* Skills Matrix: Matched vs Missing */}
              <div className="space-y-3">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 flex items-center space-x-1 mb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Matched Skills ({analysis.skillsAnalysis?.matched?.length || 0})</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.skillsAnalysis?.matched?.length > 0 ? (
                      analysis.skillsAnalysis.matched.map((skill, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800"
                        >
                          ✓ {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">No direct skill matches detected.</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-rose-600 flex items-center space-x-1 mb-1.5">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Missing / Gap Skills ({analysis.skillsAnalysis?.missing?.length || 0})</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.skillsAnalysis?.missing?.length > 0 ? (
                      analysis.skillsAnalysis.missing.map((skill, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-bold text-xs border border-rose-200 dark:border-rose-800"
                        >
                          ✕ {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-600 font-bold">
                        100% of required skills present in resume!
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Job Details Excerpt */}
              <div className="flex-1 min-h-[160px] max-h-[260px] overflow-y-auto p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                <p className="font-bold text-slate-900 dark:text-white mb-2">
                  Role: {selectedJob.title}
                </p>
                {selectedJob.description || 'No extended description provided.'}
              </div>

              {/* Ready to apply button */}
              {onApplyJob && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="text-xs text-slate-500 font-medium">
                    Ready to submit your application?
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyJob(selectedJob)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
                  >
                    <span>Apply for {selectedJob.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ACTIONABLE RESUME IMPROVEMENTS (STANDOUT FEATURE) */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Actionable Resume Improvement Suggestions
                  </h3>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  AI-crafted ATS rewrites integrating measurable outcomes and targeted role keywords.
                </p>
              </div>

              {analysis.topRecommendedKeywords?.length > 0 && (
                <div className="flex items-center space-x-1.5 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-400">Add keywords:</span>
                  {analysis.topRecommendedKeywords.slice(0, 4).map((kw, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[11px] font-bold"
                    >
                      +{kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Improvement Cards */}
            <div className="space-y-4">
              {(analysis.actionableSuggestions || []).map((sug, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md bg-blue-100/60 dark:bg-blue-950/60">
                      {sug.section || 'Work Experience'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopySuggestion(sug.improvedBullet, idx)}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-blue-50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-all cursor-pointer"
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>Copy Rewrite</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Before / Weak */}
                    <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 space-y-1">
                      <span className="text-[10px] font-black uppercase text-rose-600 dark:text-rose-400 tracking-wider">
                        Current / Weak Version
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 font-medium">
                        "{sug.currentBullet}"
                      </p>
                    </div>

                    {/* After / AI Optimized */}
                    <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 space-y-1">
                      <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider flex items-center space-x-1">
                        <Sparkles className="w-3 h-3 text-emerald-500" />
                        <span>ATS Optimized Rewrite</span>
                      </span>
                      <p className="text-slate-900 dark:text-white font-bold leading-relaxed">
                        "{sug.improvedBullet}"
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
