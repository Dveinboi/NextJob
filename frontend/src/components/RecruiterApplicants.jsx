import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Users,
  Briefcase,
  FileText,
  Sparkles,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  Search,
  Filter,
  Check,
  X
} from 'lucide-react';

export default function RecruiterApplicants() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    // 1. Fetch recruiter jobs
    api.getRecruiterJobs().then((res) => {
      if (res.success && res.data.length > 0) {
        setJobs(res.data);
        setSelectedJobId(res.data[0].id);
        fetchApplicantsForJob(res.data[0].id);
      } else {
        setLoading(false);
      }
    }).catch(() => setLoading(false));
  }, []);

  const fetchApplicantsForJob = async (jobId) => {
    setLoading(true);
    try {
      const res = await api.getJobApplicants(jobId);
      if (res.success) {
        setApplicants(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJobSelect = (jobId) => {
    setSelectedJobId(jobId);
    fetchApplicantsForJob(jobId);
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      const res = await api.updateApplicationStatus(appId, newStatus);
      if (res.success) {
        setApplicants((prev) =>
          prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
        );
        setActionSuccess(`Status updated to "${newStatus.replace('_', ' ')}". Notification dispatched to candidate.`);
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update status.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'under_review':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300';
      case 'shortlisted':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 border-indigo-300';
      case 'accepted':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300';
      case 'rejected':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Top Controls: Job Selector */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl border border-slate-200/80 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <span>Applicant Pipeline & Decision Studio</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Review candidate resumes, match scores, and update candidate stages with live candidate notification triggers.
          </p>
        </div>

        {/* Job Dropdown Selector */}
        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Active Job:
          </label>
          <select
            value={selectedJobId}
            onChange={(e) => handleJobSelect(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[240px]"
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.company})
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center space-x-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Applicants Table / Grid */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-3xl p-6 h-32 animate-pulse"></div>
          ))}
        </div>
      ) : applicants.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center max-w-lg mx-auto">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-800 dark:text-white">
            No applicants for this role yet
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Candidates who apply with 1-click will appear here with match scores and stored resumes.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applicants.map((app) => {
            const seeker = app.seeker || {
              name: 'Alex Rivera',
              email: 'alex.rivera@example.com',
              headline: 'Senior Full Stack Engineer',
              experience_years: 4,
              skills: ['React', 'Node.js', 'Express', 'TypeScript'],
              resume_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              resume_name: 'alex_resume.pdf',
            };

            return (
              <div
                key={app.id}
                className="glass-card rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow border border-slate-200/80 dark:border-slate-800"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Candidate Info */}
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-extrabold text-base flex items-center justify-center flex-shrink-0">
                      {seeker.name?.charAt(0) || 'C'}
                    </div>

                    <div>
                      <div className="flex items-center space-x-2.5">
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {seeker.name}
                        </h4>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                            app.status
                          )}`}
                        >
                          {app.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>

                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                        {seeker.headline || 'Software Engineer'}
                      </p>

                      <p className="text-[11px] text-slate-400 mt-1">
                        {seeker.email} • Exp: {seeker.experience_years || 0} years
                      </p>

                      {/* Candidate Skills */}
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {(seeker.skills || []).slice(0, 5).map((s) => (
                          <span
                            key={s}
                            className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Match Score & Resume View */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {/* Match Score Pill */}
                    <div className="bg-indigo-50/80 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 p-3 rounded-2xl text-center min-w-[120px]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                        Match Score
                      </span>
                      <p className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
                        {app.match_score || 85}%
                      </p>
                    </div>

                    {/* View Resume Button */}
                    {seeker.resume_url ? (
                      <a
                        href={seeker.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-600 flex items-center space-x-1.5 shadow-sm"
                      >
                        <FileText className="w-4 h-4 text-emerald-500" />
                        <span>Inspect Resume</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    ) : (
                      <span className="text-xs text-rose-500 font-bold">No Resume</span>
                    )}

                    {/* Action Decision Buttons */}
                    <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
                      {/* 1. Under Review */}
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'under_review')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          app.status === 'under_review'
                            ? 'bg-amber-500 text-white'
                            : 'text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-950/50'
                        }`}
                        title="Mark Under Review (Notifies candidate)"
                      >
                        Review
                      </button>

                      {/* 2. Shortlist */}
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'shortlisted')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          app.status === 'shortlisted'
                            ? 'bg-indigo-600 text-white'
                            : 'text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-950/50'
                        }`}
                        title="Shortlist for interview"
                      >
                        Shortlist
                      </button>

                      {/* 3. Accept */}
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'accepted')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          app.status === 'accepted'
                            ? 'bg-emerald-600 text-white'
                            : 'text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-950/50'
                        }`}
                        title="Accept / Offer"
                      >
                        Accept
                      </button>

                      {/* 4. Reject */}
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'rejected')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          app.status === 'rejected'
                            ? 'bg-rose-600 text-white'
                            : 'text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/50'
                        }`}
                        title="Reject application"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
