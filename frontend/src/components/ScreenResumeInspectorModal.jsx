import React, { useState } from 'react';
import { api } from '../services/api';
import {
  X,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Check,
  Clock,
  XCircle,
  FileText,
  ExternalLink,
  Download,
  Award,
  Loader2
} from 'lucide-react';

export default function ScreenResumeInspectorModal({
  candidate,
  isOpen,
  onClose,
  onUpdateStatus
}) {
  const [activeTab, setActiveTab] = useState('resume');
  const [loadingResume, setLoadingResume] = useState(false);

  const handleOpenResume = async () => {
    if (!candidate) return;
    if (candidate.resume_url && candidate.resume_url.startsWith('http')) {
      window.open(candidate.resume_url, '_blank');
      return;
    }
    setLoadingResume(true);
    try {
      const res = await api.getApplicationResumeSignedUrl(candidate.id);
      if (res.success && res.data?.signedUrl) {
        window.open(res.data.signedUrl, '_blank');
      } else {
        alert('Could not retrieve candidate resume. Please check if resume was uploaded.');
      }
    } catch (err) {
      alert('Error loading secure resume URL.');
    } finally {
      setLoadingResume(false);
    }
  };

  if (!isOpen || !candidate) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Slide-over Panel (Screen 10) */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
        {/* Top Header Card */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50/60 dark:bg-slate-850">
          <div className="flex items-start space-x-4">
            <img
              src={candidate.avatar}
              alt={candidate.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-700 shadow-sm flex-shrink-0"
            />
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {candidate.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-black text-xs border border-emerald-300 dark:border-emerald-800">
                  ⚡ {candidate.matchScore}% Match
                </span>
              </div>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                {candidate.role}
              </p>

              {/* Contact Information Bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium pt-1">
                <span className="flex items-center space-x-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{candidate.email}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{candidate.phone}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{candidate.location}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>{candidate.experience}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs: Resume | Profile | Activity */}
        <div className="px-6 border-b border-slate-200 dark:border-slate-800 flex items-center space-x-6 text-xs font-bold bg-white dark:bg-slate-900">
          <button
            onClick={() => setActiveTab('resume')}
            className={`py-3 transition-colors ${
              activeTab === 'resume'
                ? 'text-blue-600 border-b-2 border-blue-600 font-black'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Resume
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 transition-colors ${
              activeTab === 'profile'
                ? 'text-blue-600 border-b-2 border-blue-600 font-black'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`py-3 transition-colors ${
              activeTab === 'activity'
                ? 'text-blue-600 border-b-2 border-blue-600 font-black'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Activity
          </button>
        </div>

        {/* Main Body: Resume Document Layout + Right Summary Sidecard */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Resume Viewer (8 cols) */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-md space-y-6 text-left">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {candidate.name}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600">
                    {candidate.role}
                  </p>
                </div>
                {candidate.resume_url ? (
                  <button
                    onClick={handleOpenResume}
                    disabled={loadingResume}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-1.5 shadow-xs transition-all"
                  >
                    {loadingResume ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{loadingResume ? 'Fetching...' : 'Download PDF'}</span>
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 font-medium">No PDF attached</span>
                )}
              </div>

              {/* Verified Resume Attachment Status */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-slate-900 dark:text-white">
                      {candidate.resume_name || `${candidate.name}_Resume.pdf`}
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      {candidate.resume_url ? 'Verified stored resume on profile' : 'Candidate has not uploaded a resume yet'}
                    </p>
                  </div>
                </div>
                {candidate.resume_url && (
                  <button
                    onClick={handleOpenResume}
                    disabled={loadingResume}
                    className="text-xs font-bold text-blue-600 hover:underline flex items-center space-x-1"
                  >
                    <span>View File</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Education */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Education
                </h4>
                {candidate.education && candidate.education.length > 0 ? (
                  candidate.education.map((edu, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                        <span>{edu.degree || edu.course || 'Degree / Certification'}</span>
                        <span className="text-slate-400">{edu.year || ''}</span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {edu.institution || edu.school || ''}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">
                    No specific education records added yet.
                  </p>
                )}
              </div>

              {/* Experience */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Experience
                </h4>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span>{candidate.headline || 'Work Experience'}</span>
                    <span className="text-slate-400">{candidate.experience}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {candidate.bio || 'Candidate has not provided a detailed work history.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Summary Sidebar (4 cols) */}
            <div className="lg:col-span-4 space-y-5 text-left">
              {/* Key Skills */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Key Skills
                </h4>
                {candidate.skills && candidate.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-900"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No skills added yet.</p>
                )}
              </div>

              {/* Candidate Summary */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Candidate Summary
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {candidate.bio || candidate.headline || 'No summary provided by the candidate.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sticky Action Buttons: Hire Candidate | Shortlist | Under Review | Reject */}
        <div className="p-4 px-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => {
              onClose && onClose();
              onUpdateStatus && onUpdateStatus(candidate.id, 'hired');
            }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/30 transition-all flex items-center space-x-1.5 cursor-pointer"
            title="Mark this candidate as Hired"
          >
            <Award className="w-4 h-4" />
            <span>Hire Candidate 🌟</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose && onClose();
              onUpdateStatus && onUpdateStatus(candidate.id, 'shortlisted');
            }}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/25 transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Shortlist</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose && onClose();
              onUpdateStatus && onUpdateStatus(candidate.id, 'under_review');
            }}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/25 transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <Clock className="w-4 h-4" />
            <span>Under Review</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose && onClose();
              onUpdateStatus && onUpdateStatus(candidate.id, 'rejected');
            }}
            className="px-5 py-2.5 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 font-bold text-xs transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Reject</span>
          </button>
        </div>
      </div>
    </div>
  );
}
