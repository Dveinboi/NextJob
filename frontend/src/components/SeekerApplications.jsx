import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Clock,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  Calendar,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Layers
} from 'lucide-react';

export default function SeekerApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await api.getSeekerApplications();
      if (res.success) {
        setApplications(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'under_review':
        return {
          label: 'Under Review 🔍',
          className: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300',
          step: 2,
        };
      case 'shortlisted':
        return {
          label: 'Shortlisted 🎉',
          className: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 border-indigo-300',
          step: 3,
        };
      case 'accepted':
        return {
          label: 'Accepted / Offer 🚀',
          className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300',
          step: 4,
        };
      case 'rejected':
        return {
          label: 'Not Selected',
          className: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300',
          step: 4,
        };
      default:
        return {
          label: 'Applied 📨',
          className: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300',
          step: 1,
        };
    }
  };

  const filtered = applications.filter((app) => {
    if (filterStatus === 'all') return true;
    return app.status === filterStatus;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 mb-8 border border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
              <Layers className="w-6 h-6 text-indigo-600" />
              <span>Application Progress Tracker</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Live updates as recruiters review your profile, update status, and make decisions.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl">
            {['all', 'applied', 'under_review', 'shortlisted', 'accepted', 'rejected'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                  filterStatus === s
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-3xl p-6 h-36 animate-pulse"></div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center max-w-lg mx-auto">
          <Clock className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-800 dark:text-white">
            No applications found in this category
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Browse the Job Feed to discover roles matching your skills and apply with 1-click.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((app) => {
            const badge = getStatusBadge(app.status);
            return (
              <div
                key={app.id}
                className="glass-card rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow border border-slate-200/80 dark:border-slate-800"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Job and Company details */}
                  <div className="flex items-start space-x-4">
                    <img
                      src={
                        app.job?.company_logo ||
                        'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=60'
                      }
                      alt="Company"
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {app.job?.title || 'Engineering Role'}
                        </h4>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-semibold mt-1">
                        {app.job?.company || 'Company'} • {app.job?.location || 'Remote'}
                      </p>

                      <div className="flex items-center space-x-3 text-[11px] text-slate-400 mt-2">
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>Applied: {new Date(app.created_at).toLocaleDateString()}</span>
                        </span>
                        {app.match_score && (
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center space-x-1">
                            <Sparkles className="w-3 h-3" />
                            <span>{app.match_score}% Match Score</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Visual Status Pipeline */}
                  <div className="flex items-center space-x-2 sm:space-x-4 self-start lg:self-center bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
                    {/* Step 1: Applied */}
                    <div className="flex items-center space-x-1 text-xs font-bold text-slate-700 dark:text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                        ✓
                      </div>
                      <span className="hidden sm:inline">Applied</span>
                    </div>

                    <div className="w-6 sm:w-10 h-0.5 bg-slate-300 dark:bg-slate-600"></div>

                    {/* Step 2: Under Review */}
                    <div
                      className={`flex items-center space-x-1 text-xs font-bold ${
                        badge.step >= 2 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                          badge.step >= 2
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                        }`}
                      >
                        {badge.step >= 2 ? '2' : '2'}
                      </div>
                      <span className="hidden sm:inline">Under Review</span>
                    </div>

                    <div className="w-6 sm:w-10 h-0.5 bg-slate-300 dark:bg-slate-600"></div>

                    {/* Step 3: Decision */}
                    <div
                      className={`flex items-center space-x-1 text-xs font-bold ${
                        app.status === 'accepted'
                          ? 'text-emerald-600'
                          : app.status === 'shortlisted'
                          ? 'text-indigo-600'
                          : app.status === 'rejected'
                          ? 'text-rose-500'
                          : 'text-slate-400'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                          app.status === 'accepted' || app.status === 'shortlisted'
                            ? 'bg-emerald-500 text-white'
                            : app.status === 'rejected'
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                        }`}
                      >
                        {app.status === 'rejected' ? '✕' : '3'}
                      </div>
                      <span className="hidden sm:inline">
                        {app.status === 'accepted'
                          ? 'Accepted'
                          : app.status === 'rejected'
                          ? 'Rejected'
                          : app.status === 'shortlisted'
                          ? 'Shortlisted'
                          : 'Decision'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Recruiter Notes or Feedback if any */}
                {app.recruiter_notes && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-900 dark:text-white">Note from Hiring Team: </span>
                    <span>{app.recruiter_notes}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
