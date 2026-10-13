import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Zap,
  FileText,
  User,
  CheckCircle,
  AlertCircle,
  X,
  ExternalLink,
  Sparkles
} from 'lucide-react';

export default function OneClickApplyModal({ job, isOpen, onClose, onSuccess, openProfileModal }) {
  const { profile } = useAuth();
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen || !job) return null;

  const hasResume = Boolean(profile?.resume_url || profile?.resume_storage_path || profile?.resume_file_name);
  const match = job.match;

  const handleApply = async () => {
    if (!hasResume) {
      setErrorMsg('Resume missing: please upload your resume in your Naukri profile before applying.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.applyToJob(job.id, coverNote);
      if (res.success) {
        onSuccess(job);
        onClose();
      } else {
        setErrorMsg(res.message || 'Failed to submit application.');
      }
    } catch (err) {
      setErrorMsg('Network error while submitting application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
      <div className="glass-card w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Zap className="w-6 h-6 text-amber-300 fill-amber-300" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              1-Click Fast Apply
            </h3>
            <p className="text-xs text-slate-500">
              Applying to <strong>{job.title}</strong> at {job.company}
            </p>
          </div>
        </div>

        {/* Naukri-Style Reusable Profile Summary */}
        <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-indigo-500" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {profile?.name || 'Candidate'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">{profile?.email}</span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 italic">
            "{profile?.headline || 'Full Stack Engineer'}"
          </p>

          {/* Attached Resume Indicator */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {profile?.resume_file_name || profile?.resume_name || 'Resume Attached'}
              </span>
            </div>
            {hasResume ? (
              <a
                href={profile.resume_url}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
              >
                <span>Preview</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span className="text-xs font-bold text-rose-500">No Resume Found</span>
            )}
          </div>
        </div>

        {/* Warning if no resume attached */}
        {!hasResume && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start space-x-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Your resume is not attached yet!</p>
              <button
                onClick={() => {
                  onClose();
                  openProfileModal();
                }}
                className="mt-1 font-bold underline hover:text-rose-800"
              >
                Go to Naukri Profile & Upload Resume PDF ➔
              </button>
            </div>
          </div>
        )}

        {/* Match Fit Reminder */}
        {match && (
          <div className="mt-4 p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Calculated Fit Score:
              </span>
            </div>
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
              {match.matchScore}% - {match.fitRating}
            </span>
          </div>
        )}

        {/* Optional Cover Note */}
        <div className="mt-4">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Quick Note to Recruiter (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Introduce yourself or highlight why you're a great fit for this role..."
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {errorMsg && (
          <p className="mt-2 text-xs font-bold text-rose-500">{errorMsg}</p>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={submitting || !hasResume}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold tracking-wide shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{submitting ? 'Submitting...' : 'Confirm 1-Click Application'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
