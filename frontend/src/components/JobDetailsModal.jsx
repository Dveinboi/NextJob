import React from 'react';
import {
  X,
  MapPin,
  DollarSign,
  Briefcase,
  Calendar,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Zap,
  Building2
} from 'lucide-react';

export default function JobDetailsModal({ job, isOpen, onClose, onQuickApply, isSeeker }) {
  if (!isOpen || !job) return null;

  const match = job.match;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
      <div className="glass-card w-full max-w-3xl rounded-3xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Company Header */}
        <div className="flex items-start space-x-4 mb-6">
          <img
            src={
              job.company_logo ||
              'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=60'
            }
            alt={job.company}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-md"
          />
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {job.title}
            </h3>
            <p className="text-sm font-semibold text-slate-500">
              {job.company} • <span className="text-indigo-600">{job.category}</span>
            </p>
          </div>
        </div>

        {/* Match Fit Badge Banner */}
        {isSeeker && match && (
          <div className="mb-6 p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Match Score: <span className="text-indigo-600 dark:text-indigo-400">{match.matchScore}% ({match.fitRating})</span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  Calculated against your Naukri profile skills and experience.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                onClose();
                onQuickApply(job);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center space-x-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>1-Click Apply</span>
            </button>
          </div>
        )}

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Location
            </span>
            <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{job.location}</span>
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Salary Range
            </span>
            <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
              <DollarSign className="w-3.5 h-3.5" />
              <span>${(job.salary_min / 1000).toFixed(0)}k - ${(job.salary_max / 1000).toFixed(0)}k</span>
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Experience
            </span>
            <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{job.experience_level}</span>
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Employment
            </span>
            <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center space-x-1 capitalize">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              <span>{job.job_type}</span>
            </p>
          </div>
        </div>

        {/* Required Skills Cloud */}
        <div className="mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Required Technical Competencies
          </h4>
          <div className="flex flex-wrap gap-2">
            {(job.required_skills || []).map((skill) => {
              const isMatched = match?.matchedSkills?.some(
                (s) => s.toLowerCase() === skill.toLowerCase()
              );
              return (
                <span
                  key={skill}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl flex items-center space-x-1.5 ${
                    isMatched
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {isMatched && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                  <span>{skill}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Job Description Body */}
        <div className="mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            About the Role & Responsibilities
          </h4>
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {job.description}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Deadline: {new Date(job.deadline).toLocaleDateString()}
          </span>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Close
            </button>
            {isSeeker && (
              <button
                onClick={() => {
                  onClose();
                  onQuickApply(job);
                }}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold tracking-wide shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2"
              >
                <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>1-Click Apply</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
