import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Users,
  Search,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Sparkles,
  ArrowRight,
  Inbox,
  ArrowLeft
} from 'lucide-react';
import ScreenResumeInspectorModal from './ScreenResumeInspectorModal';
import { Columns, Scale, Trophy, Flame } from 'lucide-react';

export default function ScreenCandidatePipelineTable({ onBack, onNavigateToComparison }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [inspectingCandidate, setInspectingCandidate] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState([]);

  useEffect(() => {
    loadRecruiterApplicants();
  }, []);

  const loadRecruiterApplicants = async () => {
    setLoading(true);
    try {
      const jobsRes = await api.getRecruiterJobs();
      if (jobsRes.success && jobsRes.data?.length > 0) {
        // Fetch applicants for all recruiter's jobs
        const allApplicantsPromises = jobsRes.data.map((job) =>
          api.getJobApplicants(job.id).catch(() => ({ success: false, data: [] }))
        );
        const results = await Promise.all(allApplicantsPromises);
        const combined = [];
        results.forEach((res, index) => {
          if (res.success && res.data) {
            const jobTitle = jobsRes.data[index].title;
            res.data.forEach((app) => {
              combined.push({
                id: app.id,
                name: app.profiles?.name || 'Applicant',
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(app.profiles?.name || 'Candidate')}&background=0D8ABC&color=fff`,
                role: jobTitle,
                email: app.profiles?.email || '',
                phone: app.profiles?.phone || '',
                location: app.profiles?.location || '',
                experience: app.profiles?.experience_years ? `${app.profiles.experience_years} yrs exp` : 'Not specified',
                matchScore: app.match_score || 0,
                skills: Array.isArray(app.profiles?.skills) ? app.profiles.skills : [],
                appliedTime: new Date(app.applied_at || app.created_at || Date.now()).toLocaleDateString(),
                status: app.status,
                statusLabel: app.status.replace('_', ' ').toUpperCase(),
                resume_url: app.resume_url || app.profiles?.resume_url,
                resume_name: app.resume_name || app.profiles?.resume_name,
                headline: app.profiles?.headline || '',
                bio: app.profiles?.bio || '',
                education: app.profiles?.education || []
              });
            });
          }
        });
        setCandidates(combined);
      } else {
        setCandidates([]);
      }
    } catch (err) {
      console.error(err);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  const filterTabs = [
    { label: 'All', count: candidates.length },
    { label: 'Applied', count: candidates.filter((c) => c.status === 'applied').length },
    { label: 'Under Review', count: candidates.filter((c) => c.status === 'under_review').length },
    { label: 'Shortlisted', count: candidates.filter((c) => c.status === 'shortlisted').length },
    { label: 'Hired', count: candidates.filter((c) => c.status === 'hired').length },
    { label: 'Accepted', count: candidates.filter((c) => c.status === 'accepted').length }
  ];

  const handleUpdateStatus = async (candidateId, newStatus) => {
    // Immediately close modal and go back to pipeline view
    setInspectingCandidate(null);
    try {
      const res = await api.updateApplicationStatus(candidateId, newStatus);
      if (res && res.needsSqlMigration) {
        alert(res.message);
      }
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candidateId
            ? { ...c, status: newStatus, statusLabel: newStatus.replace('_', ' ').toUpperCase() }
            : c
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = candidates.filter((c) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Applied') return c.status === 'applied';
    if (activeFilter === 'Under Review') return c.status === 'under_review';
    if (activeFilter === 'Shortlisted') return c.status === 'shortlisted';
    if (activeFilter === 'Hired') return c.status === 'hired';
    if (activeFilter === 'Accepted') return c.status === 'accepted';
    return true;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Title & Actions Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-blue-600 shadow-xs transition-all cursor-pointer group flex-shrink-0"
                title="Go Back"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              </button>
            )}
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Candidate Pipeline
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Review incoming applicants, inspect parsed resumes, and move profiles through your recruitment funnel
              </p>
            </div>
          </div>

          {/* Quick Comparison Studio & Bulk Shortlisting Launcher Button */}
          {onNavigateToComparison && (
            <button
              type="button"
              onClick={() => onNavigateToComparison(selectedForCompare)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-black transition-all cursor-pointer shadow-md shadow-blue-600/20 flex items-center space-x-2 self-start sm:self-auto"
            >
              <Sparkles className="w-4 h-4" />
              <span>Comparison Studio & Bulk Shortlist</span>
              {selectedForCompare.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-white text-[10px]">
                  {selectedForCompare.length} Selected
                </span>
              )}
            </button>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.label;
            return (
              <button
                key={tab.label}
                onClick={() => setActiveFilter(tab.label)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Candidate Pipeline Table */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200 animate-pulse">
          Loading candidate applications...
        </div>
      ) : candidates.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
          <Inbox className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-sm text-slate-800">No applicants yet</h3>
          <p className="text-xs text-slate-400">
            When candidates submit applications for your openings, they will appear here in real-time.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-6">Candidate</th>
                  <th className="py-3.5 px-4">Match %</th>
                  <th className="py-3.5 px-4">Skills</th>
                  <th className="py-3.5 px-4">Applied</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((candidate) => (
                  <tr
                    key={candidate.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {/* Candidate Avatar & Name */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <img
                          src={candidate.avatar}
                          alt={candidate.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-xs flex-shrink-0"
                        />
                        <div>
                          <span className="font-extrabold text-slate-900 block">
                            {candidate.name}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {candidate.role}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Match % */}
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 font-black text-xs border border-emerald-200">
                        <span>⚡</span>
                        <span>{candidate.matchScore}% Match</span>
                      </span>
                    </td>

                    {/* Skills tags */}
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {candidate.skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Applied Time */}
                    <td className="py-4 px-4 text-slate-500 font-medium">
                      {candidate.appliedTime}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-black border inline-flex items-center space-x-1 ${
                          candidate.status === 'hired'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-2xs'
                            : candidate.status === 'shortlisted'
                            ? 'bg-purple-100 text-purple-800 border-purple-200'
                            : candidate.status === 'under_review'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : candidate.status === 'accepted'
                            ? 'bg-teal-100 text-teal-800 border-teal-200'
                            : candidate.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800 border-rose-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {candidate.status === 'hired' && <span>🌟</span>}
                        <span>{candidate.statusLabel}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {/* Toggle Compare Button */}
                        {onNavigateToComparison && (
                          <button
                            type="button"
                            onClick={() => {
                              const alreadySelected = selectedForCompare.some((c) => c.id === candidate.id);
                              if (alreadySelected) {
                                setSelectedForCompare((prev) => prev.filter((c) => c.id !== candidate.id));
                              } else {
                                if (selectedForCompare.length >= 3) {
                                  alert('You can select up to 3 candidates to compare side-by-side.');
                                  return;
                                }
                                setSelectedForCompare((prev) => [...prev, candidate]);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1 ${
                              selectedForCompare.some((c) => c.id === candidate.id)
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                            }`}
                            title="Compare side-by-side (up to 3)"
                          >
                            <span>
                              {selectedForCompare.some((c) => c.id === candidate.id) ? '✓ In Compare' : '+ Compare'}
                            </span>
                          </button>
                        )}

                        {candidate.status !== 'hired' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(candidate.id, 'hired')}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black transition-all shadow-xs cursor-pointer flex items-center space-x-1"
                            title="Quick Hire this candidate"
                          >
                            <span>Hire</span>
                            <span>★</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setInspectingCandidate(candidate)}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 text-xs font-bold transition-all shadow-xs cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Floating Bottom Comparison Tray when 1 or more candidates are tagged for comparison */}
      {selectedForCompare.length > 0 && onNavigateToComparison && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-6 py-3.5 rounded-2xl shadow-2xl border border-slate-700 flex items-center space-x-4 animate-in slide-in-from-bottom-4">
          <div className="flex items-center space-x-2">
            <span className="w-6 h-6 rounded-full bg-blue-500 text-white font-black text-xs flex items-center justify-center">
              {selectedForCompare.length}
            </span>
            <span className="text-xs font-bold text-slate-200">
              {selectedForCompare.length} of 3 Candidates Ready for Comparison
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToComparison(selectedForCompare)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black transition-all shadow-md flex items-center space-x-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Launch Comparison Studio</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedForCompare([])}
            className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Screen 10: Slide-over Resume Inspector Drawer */}
      <ScreenResumeInspectorModal
        candidate={inspectingCandidate}
        isOpen={Boolean(inspectingCandidate)}
        onClose={() => setInspectingCandidate(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
