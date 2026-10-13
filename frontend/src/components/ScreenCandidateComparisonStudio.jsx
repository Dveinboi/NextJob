import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Sparkles,
  ArrowLeft,
  ArrowUpDown,
  Check,
  X,
  Briefcase,
  GraduationCap,
  DollarSign,
  MapPin,
  Calendar,
  FileText,
  Star,
  Flame,
  Zap,
  AlertCircle,
  Trophy,
  Layers,
  ChevronRight,
  TrendingUp,
  SlidersHorizontal,
  PlusCircle,
  MinusCircle
} from 'lucide-react';
import ScreenResumeInspectorModal from './ScreenResumeInspectorModal';

export default function ScreenCandidateComparisonStudio({
  onBack,
  initialSelectedCandidates = [],
  onTriggerToast
}) {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('all');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Comparison slots (max 3)
  const [comparedCandidates, setComparedCandidates] = useState([]);

  // Checkbox selection for bulk operations
  const [selectedCandidateIds, setSelectedCandidateIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [bulkConfirmModal, setBulkConfirmModal] = useState(null); // { status, count, ids }
  const [bulkRecruiterNotes, setBulkRecruiterNotes] = useState('');

  // Resume inspection modal state
  const [inspectingCandidate, setInspectingCandidate] = useState(null);

  // Load recruiter jobs and applications
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const jobsRes = await api.getRecruiterJobs();
      if (jobsRes.success && jobsRes.data?.length > 0) {
        setJobs(jobsRes.data);

        // Fetch applicants for all recruiter's jobs
        const promises = jobsRes.data.map((job) =>
          api.getJobApplicants(job.id).catch(() => ({ success: false, data: [] }))
        );
        const results = await Promise.all(promises);

        const allCandidates = [];
        results.forEach((res, idx) => {
          if (res.success && res.data) {
            const job = jobsRes.data[idx];
            res.data.forEach((app) => {
              const prof = app.profiles || app.candidate || {};
              allCandidates.push({
                id: app.id,
                jobId: job.id,
                jobTitle: job.title,
                jobCompany: job.company,
                jobRequiredSkills: Array.isArray(job.required_skills) ? job.required_skills : [],
                jobMinExp: job.min_experience || 0,
                jobMaxExp: job.max_experience || 5,
                jobSalaryMin: job.salary_min || 0,
                jobSalaryMax: job.salary_max || 0,
                jobCurrency: job.currency || 'INR',
                candidateId: prof.id || app.candidate_id,
                name: prof.name || 'Candidate',
                email: prof.email || '',
                phone: prof.phone || '',
                location: prof.location || 'Location Not Specified',
                avatar: prof.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(prof.name || 'Candidate')}&background=0D8ABC&color=fff`,
                headline: prof.headline || 'Software Engineer',
                bio: prof.bio || 'Motivated professional looking for high impact growth.',
                experienceYears: Number(prof.experience_years) || 0,
                experienceLabel: prof.experience_years ? `${prof.experience_years} yrs exp` : 'Entry Level',
                skills: Array.isArray(prof.skills) ? prof.skills : [],
                education: Array.isArray(prof.education) ? prof.education : [],
                workExperience: Array.isArray(prof.work_experience) ? prof.work_experience : [],
                expectedSalary: prof.expected_salary ? `₹${Number(prof.expected_salary).toLocaleString()}` : 'Negotiable',
                noticePeriod: prof.notice_period || 'Immediate',
                preferredWorkMode: prof.preferred_work_mode || 'Hybrid / Remote',
                matchScore: Number(app.match_score) || 0,
                matchedSkills: Array.isArray(app.matched_skills) ? app.matched_skills : [],
                missingSkills: Array.isArray(app.missing_skills) ? app.missing_skills : [],
                appliedTime: new Date(app.applied_at || app.created_at || Date.now()).toLocaleDateString(),
                status: app.status || 'applied',
                statusLabel: (app.status || 'applied').replace('_', ' ').toUpperCase(),
                recruiterNotes: app.recruiter_notes || '',
                resume_url: app.resume_url || prof.resume_url,
                resume_name: app.resume_snapshot_name || prof.resume_file_name || 'Resume.pdf'
              });
            });
          }
        });

        // Sort descending by Match Score
        allCandidates.sort((a, b) => b.matchScore - a.matchScore);
        setCandidates(allCandidates);

        // Preload compared candidates if passed via props
        if (initialSelectedCandidates && initialSelectedCandidates.length > 0) {
          const matched = allCandidates.filter((c) =>
            initialSelectedCandidates.some((init) => init.id === c.id || init.id === c.candidateId)
          ).slice(0, 3);
          setComparedCandidates(matched);
        } else if (allCandidates.length > 0) {
          // Pre-populate top 2 or 3 for immediate comparison experience!
          setComparedCandidates(allCandidates.slice(0, Math.min(3, allCandidates.length)));
        }
      } else {
        setJobs([]);
        setCandidates([]);
      }
    } catch (err) {
      console.error('Error loading comparison studio data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter candidates by job and search
  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      // Job filter
      if (selectedJobId !== 'all' && c.jobId !== selectedJobId) {
        return false;
      }
      // Status filter
      if (statusFilter !== 'All') {
        const target = statusFilter.toLowerCase().replace(' ', '_');
        if (c.status !== target) return false;
      }
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const inName = c.name.toLowerCase().includes(query);
        const inRole = c.jobTitle.toLowerCase().includes(query);
        const inHeadline = c.headline.toLowerCase().includes(query);
        const inSkills = c.skills.some((s) => s.toLowerCase().includes(query));
        const inLocation = c.location.toLowerCase().includes(query);
        return inName || inRole || inHeadline || inSkills || inLocation;
      }
      return true;
    });
  }, [candidates, selectedJobId, statusFilter, searchTerm]);

  // Max score among currently compared candidates to award trophy
  const maxComparedScore = useMemo(() => {
    if (comparedCandidates.length === 0) return 0;
    return Math.max(...comparedCandidates.map((c) => c.matchScore));
  }, [comparedCandidates]);

  // Add candidate to comparison slot (max 3)
  const handleAddToCompare = (candidate) => {
    if (comparedCandidates.some((c) => c.id === candidate.id)) {
      // Remove if already in
      setComparedCandidates((prev) => prev.filter((c) => c.id !== candidate.id));
      return;
    }
    if (comparedCandidates.length >= 3) {
      if (onTriggerToast) {
        onTriggerToast('⚠️ You can compare up to 3 candidates simultaneously. Remove one first.');
      }
      return;
    }
    setComparedCandidates((prev) => [...prev, candidate]);
  };

  const handleRemoveFromCompare = (candidateId) => {
    setComparedCandidates((prev) => prev.filter((c) => c.id !== candidateId));
  };

  const handleClearComparison = () => {
    setComparedCandidates([]);
  };

  // Bulk selection presets
  const handleSelectTopN = (n) => {
    const topSlice = filteredCandidates.slice(0, n);
    const newSet = new Set(topSlice.map((c) => c.id));
    setSelectedCandidateIds(newSet);
    if (onTriggerToast) {
      onTriggerToast(`Selected top ${topSlice.length} candidates by match score.`);
    }
  };

  const handleSelectAll = () => {
    const allSet = new Set(filteredCandidates.map((c) => c.id));
    setSelectedCandidateIds(allSet);
  };

  const handleClearSelection = () => {
    setSelectedCandidateIds(new Set());
  };

  const handleToggleSelectCandidate = (id) => {
    setSelectedCandidateIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Quick One-Click Bulk Shortlist Top N (e.g., 10, 50, 100)
  const handleQuickShortlistTopN = (n) => {
    const topSlice = filteredCandidates.slice(0, n);
    if (topSlice.length === 0) {
      if (onTriggerToast) onTriggerToast('No candidates available to shortlist.');
      return;
    }
    const ids = topSlice.map((c) => c.id);
    setBulkConfirmModal({
      status: 'shortlisted',
      count: ids.length,
      ids,
      title: `Shortlist Top ${ids.length} Candidates`
    });
  };

  // Trigger Bulk Action Modal for Current Checked Items
  const handleTriggerBulkAction = (status) => {
    if (selectedCandidateIds.size === 0) {
      if (onTriggerToast) onTriggerToast('Please select candidates using the checkboxes first.');
      return;
    }
    const ids = Array.from(selectedCandidateIds);
    const label = status.replace('_', ' ').toUpperCase();
    setBulkConfirmModal({
      status,
      count: ids.length,
      ids,
      title: `Bulk ${label} (${ids.length} Candidates)`
    });
  };

  // Execute Bulk Status Update
  const executeBulkStatusUpdate = async () => {
    if (!bulkConfirmModal) return;
    setBulkActionLoading(true);
    const { status, ids } = bulkConfirmModal;

    try {
      const res = await api.bulkUpdateApplicationStatus(ids, status, bulkRecruiterNotes);
      if (res.success) {
        // Update local candidates state
        setCandidates((prev) =>
          prev.map((c) =>
            ids.includes(c.id)
              ? { ...c, status, statusLabel: status.replace('_', ' ').toUpperCase() }
              : c
          )
        );
        // Also update compared slots
        setComparedCandidates((prev) =>
          prev.map((c) =>
            ids.includes(c.id)
              ? { ...c, status, statusLabel: status.replace('_', ' ').toUpperCase() }
              : c
          )
        );

        if (onTriggerToast) {
          onTriggerToast(`🎉 Successfully updated ${ids.length} candidates to ${status.replace('_', ' ').toUpperCase()}!`);
        }
        setSelectedCandidateIds(new Set());
        setBulkConfirmModal(null);
        setBulkRecruiterNotes('');
      } else {
        alert(res.message || 'Failed to update candidates in bulk.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while performing bulk update.');
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Single candidate status update (from comparison card)
  const handleSingleStatusUpdate = async (candidateId, newStatus) => {
    try {
      const res = await api.updateApplicationStatus(candidateId, newStatus);
      if (res.success) {
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === candidateId
              ? { ...c, status: newStatus, statusLabel: newStatus.replace('_', ' ').toUpperCase() }
              : c
          )
        );
        setComparedCandidates((prev) =>
          prev.map((c) =>
            c.id === candidateId
              ? { ...c, status: newStatus, statusLabel: newStatus.replace('_', ' ').toUpperCase() }
              : c
          )
        );
        if (onTriggerToast) {
          onTriggerToast(`Candidate moved to ${newStatus.replace('_', ' ').toUpperCase()}`);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper to test if a skill matches job required skills
  const isSkillMatched = (candidate, skillName) => {
    return (
      candidate.matchedSkills.some((s) => s.toLowerCase() === skillName.toLowerCase()) ||
      candidate.jobRequiredSkills.some((s) => s.toLowerCase() === skillName.toLowerCase())
    );
  };

  return (
    <div className="space-y-8 text-left pb-16">
      {/* Top Header & Breadcrumb */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-blue-600 transition-all cursor-pointer group flex-shrink-0"
                title="Go Back"
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
              </button>
            )}
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Candidate Comparison Studio
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-black border border-blue-200 uppercase tracking-wide">
                  Recruiter Pro
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Compare up to 3 applicants side-by-side on skills, experience & fit score. Shortlist top 50, 100+ candidates at once.
              </p>
            </div>
          </div>

          {/* Job Opening Selector Filter */}
          <div className="flex items-center space-x-2.5 self-start md:self-auto">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Filter Opening:</span>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all cursor-pointer shadow-xs max-w-xs"
            >
              <option value="all">🌟 All Active Job Openings ({jobs.length})</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.company}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick KPI Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2 border-t border-slate-100">
          <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Pool</p>
              <p className="text-lg font-black text-slate-900">{filteredCandidates.length} Applicants</p>
            </div>
          </div>

          <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Top Match</p>
              <p className="text-lg font-black text-emerald-600">
                {filteredCandidates.length > 0 ? `${filteredCandidates[0].matchScore}% Fit` : '0%'}
              </p>
            </div>
          </div>

          <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
              <Star className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Shortlisted</p>
              <p className="text-lg font-black text-purple-700">
                {filteredCandidates.filter((c) => c.status === 'shortlisted').length}
              </p>
            </div>
          </div>

          <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Comparing</p>
              <p className="text-lg font-black text-slate-900">{comparedCandidates.length} / 3 Slots</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: SIDE-BY-SIDE CANDIDATE COMPARISON STUDIO (UP TO 3 CANDIDATES)  */}
      {/* ========================================================================= */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div className="space-y-0.5">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
                <span>Side-by-Side Comparison Arena</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-extrabold">
                  {comparedCandidates.length} of 3 Selected
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Real-time deep dive into skills matrix, career trajectory, and role qualification.
            </p>
          </div>

          {comparedCandidates.length > 0 && (
            <button
              type="button"
              onClick={handleClearComparison}
              className="text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors flex items-center space-x-1.5 self-start sm:self-auto cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Comparison Columns</span>
            </button>
          )}
        </div>

        {/* 3-Column Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map((slotIndex) => {
            const candidate = comparedCandidates[slotIndex];
            const isTopFit = candidate && candidate.matchScore === maxComparedScore && maxComparedScore > 0;

            if (!candidate) {
              return (
                <div
                  key={`empty-${slotIndex}`}
                  className="bg-white/70 border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[460px] hover:border-blue-400 hover:bg-blue-50/30 transition-all group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 group-hover:bg-blue-100 text-slate-400 group-hover:text-blue-600 flex items-center justify-center transition-all">
                    <PlusCircle className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-slate-700">Slot {slotIndex + 1} Available</h3>
                    <p className="text-xs text-slate-400 max-w-xs">
                      Pick any candidate from the ranked leaderboard below to compare skills and experience side-by-side.
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={candidate.id}
                className={`bg-white rounded-3xl border ${
                  isTopFit ? 'border-emerald-400 shadow-xl shadow-emerald-500/10 ring-2 ring-emerald-400/30' : 'border-slate-200 shadow-sm'
                } p-6 flex flex-col space-y-6 relative transition-all`}
              >
                {/* Top Badge: Highest Fit Ribbon */}
                {isTopFit && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[11px] font-black px-4 py-1 rounded-full shadow-md shadow-emerald-600/30 flex items-center space-x-1.5 uppercase tracking-wider">
                    <Trophy className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                    <span>Top Match ({candidate.matchScore}%)</span>
                  </div>
                )}

                {/* Slot controls & Remove button */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                    Candidate #{slotIndex + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFromCompare(candidate.id)}
                    className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Remove from comparison"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Candidate Header Profile */}
                <div className="flex items-start space-x-3.5">
                  <img
                    src={candidate.avatar}
                    alt={candidate.name}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100 shadow-xs flex-shrink-0"
                  />
                  <div className="space-y-1 flex-1 min-w-0">
                    <h3 className="font-black text-base text-slate-900 truncate">{candidate.name}</h3>
                    <p className="text-xs text-slate-500 font-semibold truncate">{candidate.headline}</p>
                    <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{candidate.location}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Overall Match Score Bar & Breakdown */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-700 flex items-center space-x-1.5">
                      <Zap className="w-4 h-4 text-amber-500" />
                      <span>Role Fit Match</span>
                    </span>
                    <span
                      className={`text-sm font-black px-2.5 py-0.5 rounded-full border ${
                        candidate.matchScore >= 80
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : candidate.matchScore >= 60
                          ? 'bg-blue-50 text-blue-700 border-blue-300'
                          : 'bg-amber-50 text-amber-700 border-amber-300'
                      }`}
                    >
                      {candidate.matchScore}% Match
                    </span>
                  </div>

                  {/* Visual Bar */}
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        candidate.matchScore >= 80
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                          : candidate.matchScore >= 60
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-500'
                          : 'bg-gradient-to-r from-amber-500 to-orange-500'
                      }`}
                      style={{ width: `${Math.min(100, candidate.matchScore)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-1 text-[10px] text-center font-bold text-slate-500">
                    <div>Skills: 60%</div>
                    <div>Role: 25%</div>
                    <div>Exp: 15%</div>
                  </div>
                </div>

                {/* Skills Comparison Matrix */}
                <div className="space-y-2 text-left">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Skills Matrix Comparison</span>
                    <span className="text-slate-500 font-bold">{candidate.skills.length} skills listed</span>
                  </h4>

                  <div className="space-y-2">
                    {/* Matching required skills */}
                    <div>
                      <p className="text-[10px] font-bold text-emerald-700 flex items-center space-x-1 mb-1">
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Matched Required Skills ({candidate.matchedSkills.length})</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.matchedSkills.length > 0 ? (
                          candidate.matchedSkills.map((sk) => (
                            <span
                              key={sk}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200 flex items-center space-x-1"
                            >
                              <span>✔</span>
                              <span>{sk}</span>
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">None tagged directly</span>
                        )}
                      </div>
                    </div>

                    {/* Missing skills */}
                    {candidate.missingSkills.length > 0 && (
                      <div className="pt-1">
                        <p className="text-[10px] font-bold text-rose-700 flex items-center space-x-1 mb-1">
                          <AlertCircle className="w-3 h-3 text-rose-500" />
                          <span>Skill Gaps ({candidate.missingSkills.length})</span>
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.missingSkills.slice(0, 4).map((sk) => (
                            <span
                              key={sk}
                              className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-medium border border-rose-200"
                            >
                              -{sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Other Candidate Skills */}
                    <div className="pt-1">
                      <p className="text-[10px] font-bold text-slate-400 mb-1">Additional Candidate Skills</p>
                      <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto scrollbar-none">
                        {candidate.skills
                          .filter((sk) => !candidate.matchedSkills.includes(sk))
                          .map((sk) => (
                            <span
                              key={sk}
                              className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-semibold"
                            >
                              {sk}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Experience & Background Matrix */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Experience & Seniority Fit
                  </h4>
                  <div className="bg-slate-50/80 p-3 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500 flex items-center space-x-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        <span>Total Experience:</span>
                      </span>
                      <span className="font-black text-slate-900">{candidate.experienceLabel}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500 flex items-center space-x-1">
                        <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                        <span>Job Requirement:</span>
                      </span>
                      <span className="font-bold text-blue-700">
                        {candidate.jobMinExp} - {candidate.jobMaxExp} yrs required
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500 flex items-center space-x-1">
                        <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                        <span>Expected Comp:</span>
                      </span>
                      <span className="font-bold text-slate-800">{candidate.expectedSalary}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500 flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Notice Period:</span>
                      </span>
                      <span className="font-bold text-emerald-700">{candidate.noticePeriod}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons & Resume Drawer trigger */}
                <div className="space-y-2 pt-2 mt-auto border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Status:</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border uppercase tracking-wider ${
                        candidate.status === 'hired'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : candidate.status === 'shortlisted'
                          ? 'bg-purple-100 text-purple-800 border-purple-200'
                          : candidate.status === 'under_review'
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : candidate.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {candidate.statusLabel}
                    </span>
                  </div>

                  {/* Inspect Resume Button */}
                  <button
                    type="button"
                    onClick={() => setInspectingCandidate(candidate)}
                    className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect Full Resume</span>
                  </button>

                  {/* Quick Decision Row */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSingleStatusUpdate(candidate.id, 'shortlisted')}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                        candidate.status === 'shortlisted'
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200'
                      }`}
                      title="Shortlist Candidate"
                    >
                      <Star className="w-3 h-3" />
                      <span>Shortlist</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSingleStatusUpdate(candidate.id, 'under_review')}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                        candidate.status === 'under_review'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200'
                      }`}
                      title="Mark Under Review"
                    >
                      <Clock className="w-3 h-3" />
                      <span>Review</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSingleStatusUpdate(candidate.id, 'accepted')}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                        candidate.status === 'accepted' || candidate.status === 'hired'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}
                      title="Accept / Offer"
                    >
                      <Check className="w-3 h-3" />
                      <span>Accept</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: TOP CANDIDATES LEADERBOARD & BULK SHORTLISTING STUDIO          */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Flame className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Top Candidate Ranking & Bulk Shortlisting Engine
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Candidates sorted by AI Match Score. Select presets or check rows to shortlist top 50, 100+ profiles in a single click.
            </p>
          </div>

          {/* Quick Preset Buttons for Top 10, Top 50, Top 100 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider mr-1">
              Quick Shortlist:
            </span>
            <button
              type="button"
              onClick={() => handleQuickShortlistTopN(10)}
              className="px-3.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-600 hover:text-white text-purple-700 border border-purple-200 text-xs font-black transition-all cursor-pointer shadow-xs flex items-center space-x-1"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Top 10</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickShortlistTopN(50)}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 border border-indigo-200 text-xs font-black transition-all cursor-pointer shadow-xs flex items-center space-x-1"
            >
              <Star className="w-3.5 h-3.5" />
              <span>Top 50</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickShortlistTopN(100)}
              className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 text-xs font-black transition-all cursor-pointer shadow-xs flex items-center space-x-1"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Top 100</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by candidate name, skill, title, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
            {['All', 'Applied', 'Under Review', 'Shortlisted', 'Hired'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Floating Bulk Action Floating Banner (Appears when items are selected) */}
        {selectedCandidateIds.size > 0 && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-indigo-950/20 animate-in slide-in-from-top-2">
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-blue-500 text-white font-black text-xs flex items-center justify-center">
                {selectedCandidateIds.size}
              </span>
              <div>
                <p className="text-xs font-black">
                  {selectedCandidateIds.size} Candidates Selected
                </p>
                <p className="text-[11px] text-slate-300">
                  Choose a batch action to apply to all selected applicants.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleTriggerBulkAction('shortlisted')}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center space-x-1"
              >
                <Star className="w-3.5 h-3.5" />
                <span>Shortlist Selected</span>
              </button>
              <button
                type="button"
                onClick={() => handleTriggerBulkAction('under_review')}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center space-x-1"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Mark Under Review</span>
              </button>
              <button
                type="button"
                onClick={() => handleTriggerBulkAction('accepted')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center space-x-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Accept</span>
              </button>
              <button
                type="button"
                onClick={handleClearSelection}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
              >
                Deselect
              </button>
            </div>
          </div>
        )}

        {/* Selection presets bar */}
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <div className="flex items-center space-x-2">
            <span className="font-bold">Select Presets:</span>
            <button
              type="button"
              onClick={() => handleSelectTopN(10)}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Top 10
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSelectTopN(50)}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Top 50
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSelectTopN(100)}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Top 100
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Select All ({filteredCandidates.length})
            </button>
          </div>

          {selectedCandidateIds.size > 0 && (
            <button
              type="button"
              onClick={handleClearSelection}
              className="text-rose-600 font-bold hover:underline cursor-pointer"
            >
              Clear Selection
            </button>
          )}
        </div>

        {/* Table of Ranked Candidates */}
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
            Loading candidate ranking data...
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-100">
            No candidates matched your search or job filters.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        filteredCandidates.length > 0 &&
                        filteredCandidates.every((c) => selectedCandidateIds.has(c.id))
                      }
                      onChange={(e) => {
                        if (e.target.checked) handleSelectAll();
                        else handleClearSelection();
                      }}
                      className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-3 w-16">Rank</th>
                  <th className="py-3 px-4">Candidate Profile</th>
                  <th className="py-3 px-4">Match %</th>
                  <th className="py-3 px-4">Experience</th>
                  <th className="py-3 px-4">Skills</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Compare & Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((candidate, idx) => {
                  const isChecked = selectedCandidateIds.has(candidate.id);
                  const isCompared = comparedCandidates.some((c) => c.id === candidate.id);

                  return (
                    <tr
                      key={candidate.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isChecked ? 'bg-blue-50/40' : isCompared ? 'bg-indigo-50/30' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelectCandidate(candidate.id)}
                          className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                        />
                      </td>

                      {/* Rank Indicator */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                            idx === 0
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : idx === 1
                              ? 'bg-slate-200 text-slate-800'
                              : idx === 2
                              ? 'bg-amber-50 text-amber-900 border border-amber-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                        </span>
                      </td>

                      {/* Candidate Name & Role */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={candidate.avatar}
                            alt={candidate.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-2xs flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="font-extrabold text-slate-900 block truncate">
                              {candidate.name}
                            </span>
                            <span className="text-[11px] text-slate-500 block truncate">
                              {candidate.jobTitle} • {candidate.location}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Match Score Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full font-black text-xs border ${
                            candidate.matchScore >= 80
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : candidate.matchScore >= 60
                              ? 'bg-blue-50 text-blue-700 border-blue-300'
                              : 'bg-amber-50 text-amber-700 border-amber-300'
                          }`}
                        >
                          <span>⚡</span>
                          <span>{candidate.matchScore}%</span>
                        </span>
                      </td>

                      {/* Experience */}
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {candidate.experienceLabel}
                      </td>

                      {/* Skills Chips */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {candidate.skills.slice(0, 3).map((sk) => (
                            <span
                              key={sk}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold"
                            >
                              {sk}
                            </span>
                          ))}
                          {candidate.skills.length > 3 && (
                            <span className="text-[10px] text-slate-400 font-bold self-center">
                              +{candidate.skills.length - 3}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black border uppercase tracking-wider ${
                            candidate.status === 'hired'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : candidate.status === 'shortlisted'
                              ? 'bg-purple-100 text-purple-800 border-purple-200'
                              : candidate.status === 'under_review'
                              ? 'bg-amber-100 text-amber-800 border-amber-200'
                              : candidate.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}
                        >
                          {candidate.statusLabel}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {/* Toggle Add to Side-by-Side Comparison */}
                          <button
                            type="button"
                            onClick={() => handleAddToCompare(candidate)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1 ${
                              isCompared
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                            }`}
                            title={isCompared ? 'Remove from comparison' : 'Compare side-by-side'}
                          >
                            <span>{isCompared ? '✓ Comparing' : '+ Compare'}</span>
                          </button>

                          {/* Quick Inspect Button */}
                          <button
                            type="button"
                            onClick={() => setInspectingCandidate(candidate)}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                          >
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BULK ACTION CONFIRMATION MODAL                                            */}
      {/* ========================================================================= */}
      {bulkConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-200 shadow-2xl">
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                <Star className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900">
                  {bulkConfirmModal.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  This will update the application status for all {bulkConfirmModal.count} candidates to{' '}
                  <span className="font-bold text-slate-900">{bulkConfirmModal.status.replace('_', ' ').toUpperCase()}</span>{' '}
                  and notify each candidate.
                </p>
              </div>
            </div>

            {/* Optional recruiter notes */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-700">
                Optional Feedback / Notification Note:
              </label>
              <textarea
                rows={3}
                placeholder="e.g. You have been selected based on your strong profile and match score. Our team will contact you shortly."
                value={bulkRecruiterNotes}
                onChange={(e) => setBulkRecruiterNotes(e.target.value)}
                className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all resize-none"
              />
            </div>

            <div className="flex items-center justify-end space-x-2.5 pt-2">
              <button
                type="button"
                disabled={bulkActionLoading}
                onClick={() => setBulkConfirmModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={bulkActionLoading}
                onClick={executeBulkStatusUpdate}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black transition-all cursor-pointer shadow-md shadow-purple-600/25 flex items-center space-x-1.5"
              >
                {bulkActionLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing {bulkConfirmModal.count}...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm & Update ({bulkConfirmModal.count})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screen 10: Slide-over Resume Inspector Modal */}
      <ScreenResumeInspectorModal
        candidate={inspectingCandidate}
        isOpen={Boolean(inspectingCandidate)}
        onClose={() => setInspectingCandidate(null)}
        onUpdateStatus={handleSingleStatusUpdate}
      />
    </div>
  );
}
