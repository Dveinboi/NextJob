import React, { useState } from 'react';
import {
  Star,
  Briefcase,
  MapPin,
  Clock,
  Bookmark,
  CheckCircle2,
  XCircle,
  Share2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Building2,
  Send,
  Zap,
  Check
} from 'lucide-react';

export default function NaukriJobView({ job, allJobs, onSelectJob, onApply, isSeeker }) {
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followCompany, setFollowCompany] = useState(true);

  if (!job) return null;

  const match = job.match;
  const similarJobs = allJobs.filter((j) => j.id !== job.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* 2-Column Naukri Layout: Main Content (Left) + Sidebar (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* MAIN COLUMN (LEFT, 8 COLS) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Job Header Card (Matches Naukri Screenshot) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-sm relative">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {job.title}
                </h1>

                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="text-slate-800 dark:text-slate-200 font-bold">{job.company}</span>
                  <span className="flex items-center text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 mr-0.5" />
                    3.6
                  </span>
                  <a href="#reviews" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                    (25.9K Reviews)
                  </a>
                </div>

                {/* Specs Row: Experience | Salary | Location */}
                <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-2 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex items-center space-x-1.5">
                    <Briefcase className="w-4 h-4 text-slate-400" />
                    <span>{job.experience_level || '0 - 5 years'}</span>
                  </div>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-semibold text-slate-900 dark:text-white">₹ / $</span>
                    <span>
                      {job.salary_min && job.salary_max
                        ? `$${(job.salary_min / 1000).toFixed(0)}k - $${(job.salary_max / 1000).toFixed(0)}k PA`
                        : 'Not Disclosed'}
                    </span>
                  </div>
                </div>

                {/* Location & Alert Link */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center space-x-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{job.location}</span>
                  </div>
                  <button className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
                    Send me jobs like this
                  </button>
                </div>
              </div>

              {/* Company Logo in Top-Right Box (Naukri style) */}
              <div className="w-16 h-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 p-2 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                <img
                  src={
                    job.company_logo ||
                    'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=60'
                  }
                  alt={job.company}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=60';
                  }}
                />
              </div>
            </div>

            {/* Divider */}
            <div className="my-5 border-t border-slate-100 dark:border-slate-800"></div>

            {/* Meta Row: Posted date | Openings | Applicants */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400">
                <span>Posted: <strong className="text-slate-700 dark:text-slate-300">Active</strong></span>
                <span>•</span>
                <span>Openings: <strong className="text-slate-700 dark:text-slate-300">{job.vacancies || 1}</strong></span>
                <span>•</span>
                <span>Applicants: <strong className="text-slate-700 dark:text-slate-300">100+</strong></span>
              </div>

              {/* Action Buttons: Save & Apply */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsSaved(!isSaved)}
                  className={`px-5 py-2 rounded-full text-xs font-bold border transition-all ${
                    isSaved
                      ? 'bg-blue-50 border-blue-600 text-blue-600 dark:bg-blue-950/60'
                      : 'border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 bg-white dark:bg-slate-900'
                  }`}
                >
                  {isSaved ? 'Saved' : 'Save'}
                </button>

                {isSeeker && (
                  <button
                    onClick={() => onApply(job)}
                    className="px-7 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition-all flex items-center space-x-1.5"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                    <span>Apply</span>
                  </button>
                )}
              </div>
            </div>

            {/* Follow Checkbox Row */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                id="followCheck"
                checked={followCompany}
                onChange={(e) => setFollowCompany(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
              />
              <label htmlFor="followCheck" className="cursor-pointer">
                Follow <strong>{job.company}</strong> as you apply to stay updated
              </label>
            </div>
          </div>

          {/* 2. Job Highlights & Match Score Box (Matches Screenshot) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-sm space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
                Job highlights
              </h2>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed list-disc list-inside">
                <li>
                  Proficiency in {job.required_skills?.slice(0, 4).join(', ') || 'modern programming technologies'}, strong knowledge of software engineering, scalable architectures, and problem-solving.
                </li>
                <li>
                  Design, develop, test, and deploy scalable software applications; collaborate with cross-functional product & engineering teams.
                </li>
                <li>
                  Role Category: <span className="font-semibold">{job.category}</span> | Employment: <span className="font-semibold capitalize">{job.job_type}</span>
                </li>
              </ul>
            </div>

            {/* Match Score Section */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Job match score</span>
                </h3>
                {match && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                    {match.matchScore}% Match
                  </span>
                )}
              </div>

              {/* Match Criteria Badges */}
              <div className="flex flex-wrap gap-3 text-xs text-slate-700 dark:text-slate-300">
                <span className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Early Applicant</span>
                </span>
                <span className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Keyskills Match</span>
                </span>
                <span className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Location Fit</span>
                </span>
                <span className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Work Experience</span>
                </span>
              </div>
            </div>
          </div>

          {/* 3. Job Description Body (Matches Screenshot) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Job description
            </h2>

            <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1.5">About the Role</h3>
                <p className="whitespace-pre-line">{job.description}</p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">Key Responsibilities</h3>
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Design, develop, test, and deploy scalable software applications</li>
                  <li>Write clean, maintainable, and efficient code with proper unit test coverage</li>
                  <li>Work on frontend, backend, or full-stack development based on project needs</li>
                  <li>Collaborate with cross-functional teams (Product, QA, DevOps)</li>
                  <li>Participate in code reviews and ensure engineering best practices</li>
                  <li>Debug and resolve technical issues and performance bottlenecks</li>
                </ul>
              </div>

              {/* Required Skills Cloud */}
              <div className="pt-2">
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {(job.required_skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT SIDEBAR (3 COLS, MATCHES SCREENSHOT) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 space-y-5">
          {/* 1. "Jobs you might be interested in" Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
              Jobs you might be interested in
            </h3>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {similarJobs.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectJob(item)}
                  className="py-3.5 first:pt-0 last:pb-0 cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-1">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-semibold">{item.company}</p>

                      <div className="flex items-center space-x-1.5 text-[10px] text-slate-400">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{item.location}</span>
                      </div>
                    </div>

                    <div className="w-9 h-9 rounded-lg border border-slate-100 dark:border-slate-800 p-1 flex items-center justify-center flex-shrink-0 bg-slate-50 dark:bg-slate-800">
                      <Building2 className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 text-[10px] text-slate-400">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      ${(item.salary_min / 1000).toFixed(0)}k - ${(item.salary_max / 1000).toFixed(0)}k
                    </span>
                    <span>Posted recently</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Reviews Card (Matches Screenshot) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Reviews</h3>
              <a href="#reviews" className="text-xs font-bold text-blue-600 hover:underline">
                View all
              </a>
            </div>
            <p className="text-[11px] text-slate-400">25.9K employee reviews</p>

            <div className="pt-2 text-xs text-slate-700 dark:text-slate-300 space-y-2">
              <div className="flex items-center space-x-1.5 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>3.0</span>
                <span className="text-slate-400 text-[11px] font-normal">
                  rated by Engineers in Technology
                </span>
              </div>

              <div>
                <p className="font-bold text-[11px] text-slate-800 dark:text-slate-200">Likes</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Supportive work culture, continuous learning opportunities, and global exposure.
                </p>
              </div>

              <div>
                <p className="font-bold text-[11px] text-slate-800 dark:text-slate-200">Dislikes</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Fast-paced delivery timelines during peak quarters.
                </p>
              </div>

              <a href="#reviews" className="text-xs font-bold text-blue-600 hover:underline block pt-1">
                Read full review ➔
              </a>
            </div>
          </div>

          {/* 3. Follow Company Banner Card (Matches Screenshot) */}
          <div className="bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800/60 p-5 flex items-center justify-between gap-3 shadow-sm">
            <div className="space-y-1">
              <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold leading-tight">
                Follow <strong>{job.company}</strong> to receive the latest job postings and alerts
              </p>
              <p className="text-[10px] text-slate-500">2,067k followers</p>
            </div>

            <button
              onClick={() => setIsFollowing(!isFollowing)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center space-x-1 flex-shrink-0 ${
                isFollowing
                  ? 'bg-amber-200 text-amber-900 border-amber-400'
                  : 'bg-white dark:bg-slate-900 text-blue-600 border-blue-600 hover:bg-blue-50'
              }`}
            >
              {isFollowing ? <Check className="w-3 h-3 mr-1" /> : <span>+</span>}
              <span>{isFollowing ? 'Following' : 'Follow'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
