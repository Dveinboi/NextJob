import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Bookmark,
  Share2,
  CheckCircle2,
  AlertTriangle,
  Star,
  Building2,
  Plus,
  Check,
  ArrowLeft,
  Sparkles
} from 'lucide-react';

export default function ScreenJobDetailCampus({
  job,
  onApply,
  onBack,
  onSelectSimilar,
  onAnalyzeResume,
  isAppliedProp = false
}) {
  const [activeTab, setActiveTab] = useState('details');
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [displayJob, setDisplayJob] = useState(job);
  const [isApplied, setIsApplied] = useState(isAppliedProp);

  useEffect(() => {
    if (!job) {
      api.getJobs({ limit: 1 }).then((res) => {
        if (res.success && res.data?.length > 0) {
          setDisplayJob(res.data[0]);
        }
      }).catch(() => {});
    } else {
      setDisplayJob(job);
    }
  }, [job]);

  useEffect(() => {
    if (isAppliedProp) {
      setIsApplied(true);
      return;
    }
    if (displayJob?.id) {
      api.getMyApplications().then((res) => {
        if (res.success && res.data) {
          const applied = res.data.some((a) => a.job_id === displayJob.id || a.jobs?.id === displayJob.id);
          setIsApplied(applied);
        }
      }).catch(() => {});
    }
  }, [displayJob?.id, isAppliedProp]);

  if (!displayJob) {
    return (
      <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
        <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="font-extrabold text-sm text-slate-800">No Job Selected</h3>
        <p className="text-xs text-slate-400">
          Please select an opening from Explore Jobs to view full details and requirements.
        </p>
        {onBack && (
          <button
            onClick={onBack}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
          >
            ← Explore Jobs
          </button>
        )}
      </div>
    );
  }

  const skillsList = Array.isArray(displayJob.required_skills)
    ? displayJob.required_skills
    : (displayJob.required_skills || '').split(',').map((s) => s.trim()).filter(Boolean);

  const matchScore = displayJob.match?.overall || displayJob.matchScore || 85;

  const salaryDisplay =
    displayJob.salary_min && displayJob.salary_max
      ? `₹${displayJob.salary_min.toLocaleString()} - ${displayJob.salary_max.toLocaleString()}`
      : displayJob.salary_min
      ? `₹${displayJob.salary_min.toLocaleString()}`
      : displayJob.salary || 'Competitive';

  return (
    <div className="space-y-6 text-left">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center space-x-1 text-blue-600 hover:underline mr-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        )}
        <span>Jobs</span>
        <span>›</span>
        <span className="text-slate-800 font-bold">{displayJob.title}</span>
      </div>

      {/* Top Banner Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <img
            src={displayJob.company_logo || displayJob.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80'}
            alt={displayJob.company}
            className="w-14 h-14 rounded-2xl p-2 bg-slate-50 border border-slate-200 object-contain shadow-xs flex-shrink-0"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://placehold.co/48x48?text=Co';
            }}
          />
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {displayJob.title}
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              <span className="font-bold text-slate-700">{displayJob.company}</span> •{' '}
              {displayJob.location} • {displayJob.job_type || displayJob.type || 'Full-time'} • {salaryDisplay}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className="p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-500 transition-all"
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-blue-600 text-blue-600' : ''}`} />
          </button>
          {isApplied ? (
            <span className="px-6 py-3 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center space-x-1.5 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Applied</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onApply && onApply(displayJob)}
              className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition-all"
            >
              Apply Now
            </button>
          )}
        </div>
      </div>

      {/* Tabs: Job Details | About Company */}
      <div className="border-b border-slate-200 flex items-center space-x-8 text-xs font-extrabold">
        <button
          onClick={() => setActiveTab('details')}
          className={`pb-3 transition-colors ${
            activeTab === 'details'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Job Details
        </button>
        <button
          onClick={() => setActiveTab('company')}
          className={`pb-3 transition-colors ${
            activeTab === 'company'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          About Company
        </button>
      </div>

      {/* 2-Column Split: Left (Highlights, Description, Skills) | Right (Match Score, Company Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Job Highlights */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Job Highlights
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold block">Job Type</span>
                <span className="font-extrabold text-slate-900">{displayJob.job_type || displayJob.type || 'Full-time'}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold block">Experience</span>
                <span className="font-extrabold text-slate-900">{displayJob.experience_level || displayJob.exp || '0-2 years'}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold block">Compensation</span>
                <span className="font-extrabold text-slate-900">{salaryDisplay}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold block">Location</span>
                <span className="font-extrabold text-slate-900">{displayJob.location}</span>
              </div>
            </div>
          </div>

          {/* Job Description */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Job Description
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {displayJob.description || 'No detailed description provided by the recruiter.'}
            </p>
          </div>

          {/* Required Skills */}
          {skillsList.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-500">
                Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {skillsList.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-extrabold border border-blue-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Match Score, Company Card */}
        <div className="lg:col-span-4 space-y-6">
          {/* Your Match Score (Circular Radial Gauge) */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Your Match Score
            </h3>

            <div className="flex items-center space-x-4">
              {/* Radial Score Ring */}
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="3.8"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-500"
                    strokeDasharray={`${matchScore}, 100`}
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-black text-slate-900 leading-none">
                    {matchScore}%
                  </span>
                  <span className="text-[8px] font-bold text-emerald-500">Match</span>
                </div>
              </div>

              {/* Match Criteria Breakdown */}
              <div className="flex-1 space-y-1.5 text-[11px] font-semibold text-slate-600">
                <div className="flex justify-between">
                  <span>Skills Match</span>
                  <span className="font-black text-slate-900">{displayJob.match?.skillsMatch ? `${displayJob.match.skillsMatch}%` : `${matchScore}%`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Location Match</span>
                  <span className="font-black text-slate-900">100%</span>
                </div>
              </div>
            </div>

            {/* AI Resume Analyzer Trigger Button */}
            {onAnalyzeResume && (
              <button
                type="button"
                onClick={() => onAnalyzeResume(displayJob)}
                className="w-full mt-3 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs transition-all shadow-md hover:shadow-blue-500/25 flex items-center justify-center space-x-2 group cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
                <span>⚡ Analyze Resume vs Job with AI</span>
              </button>
            )}
          </div>

          {/* Company Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src={displayJob.company_logo || displayJob.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80'}
                  alt={displayJob.company}
                  className="w-10 h-10 rounded-xl p-1 bg-slate-50 border border-slate-200 object-contain"
                />
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {displayJob.company}
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium">Verified Employer</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsFollowing(!isFollowing)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isFollowing
                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                    : 'bg-slate-900 text-white'
                }`}
              >
                {isFollowing ? 'Following' : '+ Follow'}
              </button>
            </div>

            {displayJob.company_website && (
              <a
                href={displayJob.company_website}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 hover:underline font-bold block pt-1"
              >
                Visit Company Website ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
