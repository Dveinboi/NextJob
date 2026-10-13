import React from 'react';
import {
  MapPin,
  DollarSign,
  Briefcase,
  Calendar,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Zap,
  ArrowRight
} from 'lucide-react';

export default function JobCard({ job, onOpenDetails, onQuickApply, isSeeker }) {
  const match = job.match;

  const getMatchBadgeStyle = (score) => {
    if (score >= 80) {
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
    }
    if (score >= 60) {
      return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30';
    }
    return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
  };

  return (
    <div className="glass-card rounded-3xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative group flex flex-col justify-between">
      <div>
        {/* Top Header: Company Avatar & Match Score Badge */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center space-x-3.5">
            <img
              src={job.company_logo || 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=60'}
              alt={job.company}
              className="w-12 h-12 rounded-2xl object-cover border border-slate-200/80 dark:border-slate-800 shadow-sm"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=60';
              }}
            />
            <div>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                {job.title}
              </h4>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {job.company} • <span className="text-indigo-500">{job.category}</span>
              </p>
            </div>
          </div>

          {/* Match Score Badge (Seeker View) */}
          {isSeeker && match && (
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center space-x-1.5 shadow-sm ${getMatchBadgeStyle(
                match.matchScore
              )}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{match.matchScore}% Match</span>
            </div>
          )}
        </div>

        {/* Key Job Specifications */}
        <div className="flex flex-wrap gap-2.5 my-3 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-lg">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{job.location}</span>
          </span>
          <span className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-lg font-semibold text-emerald-600 dark:text-emerald-400">
            <DollarSign className="w-3.5 h-3.5" />
            <span>${(job.salary_min / 1000).toFixed(0)}k - ${(job.salary_max / 1000).toFixed(0)}k/yr</span>
          </span>
          <span className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-lg capitalize">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            <span>{job.job_type}</span>
          </span>
          <span className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-lg">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Exp: {job.experience_level}</span>
          </span>
        </div>

        {/* Short Job Description snippet */}
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-2 leading-relaxed">
          {job.description}
        </p>

        {/* Skills Breakdown: Matched vs Required */}
        <div className="mt-4">
          <div className="flex flex-wrap gap-1.5">
            {(job.required_skills || []).slice(0, 5).map((skill) => {
              const isMatched = match?.matchedSkills?.some(
                (s) => s.toLowerCase() === skill.toLowerCase()
              );
              return (
                <span
                  key={skill}
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center space-x-1 ${
                    isMatched
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {isMatched && <CheckCircle className="w-2.5 h-2.5 text-emerald-500" />}
                  <span>{skill}</span>
                </span>
              );
            })}
            {(job.required_skills || []).length > 5 && (
              <span className="text-[10px] text-slate-400 self-center">
                +{(job.required_skills || []).length - 5} more
              </span>
            )}
          </div>
        </div>

        {/* Seeker Advice: Missing Skills Badge */}
        {isSeeker && match?.missingSkills?.length > 0 && match.matchScore >= 40 && (
          <div className="mt-3 py-1.5 px-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300 flex items-center space-x-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">
              Skill gap: add <strong>{match.missingSkills.slice(0, 2).join(', ')}</strong> to boost match
            </span>
          </div>
        )}
      </div>

      {/* Card Actions */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
        <button
          onClick={() => onOpenDetails(job)}
          className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center space-x-1 transition-colors"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        {isSeeker && (
          <button
            onClick={() => onQuickApply(job)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold tracking-wide shadow-md shadow-indigo-600/20 transition-all flex items-center space-x-1.5 group-hover:scale-102"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>1-Click Apply</span>
          </button>
        )}
      </div>
    </div>
  );
}
