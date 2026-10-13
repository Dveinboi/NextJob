import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  Edit3,
  Trash2,
  Users,
  MapPin,
  Clock,
  DollarSign,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  ExternalLink,
  Loader2,
  Building2,
  X,
  Save,
  Layers,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';

export default function ScreenRecruiterPostedJobs({
  onBack,
  onNavigateToPostJob,
  onNavigateToCandidates,
  initialSearch = ''
}) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch || '');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'published' | 'closed'

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  // Modals state
  const [editingJob, setEditingJob] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [editSkillInput, setEditSkillInput] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingJob, setDeletingJob] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const fetchMyJobs = async () => {
    setLoading(true);
    try {
      const res = await api.getRecruiterJobs();
      if (res.success && res.data) {
        setJobs(res.data);
      }
    } catch (err) {
      console.error('Error fetching posted jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Publish / Close status (1-click)
  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === 'published' ? 'closed' : 'published';
    try {
      const res = await api.updateJob(job.id, { status: nextStatus });
      if (res.success) {
        setJobs((prev) =>
          prev.map((j) => (j.id === job.id ? { ...j, status: nextStatus } : j))
        );
        showToast(
          nextStatus === 'closed'
            ? '🔒 Opening closed. Candidates can no longer apply.'
            : '✅ Opening reopened and published live to candidate feeds!'
        );
      } else {
        alert(res.message || 'Failed to update job status.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error while updating job status.');
    }
  };

  // Open Edit Modal
  const openEditModal = (job) => {
    setEditingJob(job);
    setEditFormData({
      title: job.title || '',
      category: job.category || 'Software Engineering',
      job_type: job.job_type || 'Full-time',
      work_mode: job.work_mode || 'Remote',
      location: job.location || '',
      experience_level: job.experience_level || '0-2 Years',
      min_experience: job.min_experience || 0,
      max_experience: job.max_experience || 2,
      salary_min: job.salary_min || 0,
      salary_max: job.salary_max || 0,
      vacancies: job.vacancies || 1,
      description: job.description || '',
      status: job.status || 'published',
      required_skills: Array.isArray(job.required_skills)
        ? [...job.required_skills]
        : (job.required_skills || '').split(',').map((s) => s.trim()).filter(Boolean)
    });
    setEditSkillInput('');
  };

  // Save Edit Form
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingJob) return;

    setSavingEdit(true);
    try {
      const res = await api.updateJob(editingJob.id, editFormData);
      if (res.success && res.data) {
        setJobs((prev) =>
          prev.map((j) => (j.id === editingJob.id ? { ...j, ...res.data } : j))
        );
        showToast('🎉 Job opening details updated successfully!');
        setEditingJob(null);
      } else {
        alert(res.message || 'Failed to update job.');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving job changes.');
    } finally {
      setSavingEdit(false);
    }
  };

  // Skill management in Edit Modal
  const addEditSkill = (e) => {
    e.preventDefault();
    if (editSkillInput.trim() && !editFormData.required_skills.includes(editSkillInput.trim())) {
      setEditFormData({
        ...editFormData,
        required_skills: [...editFormData.required_skills, editSkillInput.trim()]
      });
      setEditSkillInput('');
    }
  };

  const removeEditSkill = (skill) => {
    setEditFormData({
      ...editFormData,
      required_skills: editFormData.required_skills.filter((s) => s !== skill)
    });
  };

  // Delete Job
  const handleConfirmDelete = async () => {
    if (!deletingJob) return;
    setDeletingLoading(true);
    try {
      const res = await api.deleteJob(deletingJob.id);
      if (res.success) {
        setJobs((prev) => prev.filter((j) => j.id !== deletingJob.id));
        showToast('🗑️ Opening closed and removed permanently.');
        setDeletingJob(null);
      } else {
        alert(res.message || 'Failed to remove job.');
      }
    } catch (err) {
      console.error(err);
      alert('Error removing job.');
    } finally {
      setDeletingLoading(false);
    }
  };

  // KPI Metrics
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter((j) => j.status === 'published').length;
  const closedJobs = jobs.filter((j) => j.status === 'closed').length;
  const totalApplicants = jobs.reduce((acc, curr) => acc + (curr.applicant_count || 0), 0);

  // Filtering
  const filteredJobs = jobs.filter((j) => {
    if (statusFilter !== 'all' && j.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchCompany = (j.company || '').toLowerCase().includes(q);
      const matchTitle = (j.title || '').toLowerCase().includes(q);
      const matchLoc = (j.location || '').toLowerCase().includes(q);
      const matchSkills = (Array.isArray(j.required_skills)
        ? j.required_skills.join(' ')
        : (j.required_skills || '')
      ).toLowerCase().includes(q);
      return matchTitle || matchCompany || matchLoc || matchSkills;
    }
    return true;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header */}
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
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Posted Jobs
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-black">
                {totalJobs} Openings
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Manage your corporate listings, update role requirements, or close applications
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToPostJob}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Post a Job</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 leading-none block">
              {totalJobs}
            </span>
            <span className="text-[11px] font-bold text-slate-500">Total Posted</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-emerald-600 leading-none block">
              {activeJobs}
            </span>
            <span className="text-[11px] font-bold text-slate-500">Active Openings</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-700 leading-none block">
              {closedJobs}
            </span>
            <span className="text-[11px] font-bold text-slate-500">Closed Openings</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-purple-600 leading-none block">
              {totalApplicants}
            </span>
            <span className="text-[11px] font-bold text-slate-500">Total Applicants</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by company name (e.g. BrokeNoMore), title, location, or skills..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 self-start sm:self-auto">
          {[
            { id: 'all', label: 'All Jobs' },
            { id: 'published', label: 'Active' },
            { id: 'closed', label: 'Closed' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === tab.id
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Job Listings Container */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 animate-pulse bg-white rounded-3xl border border-slate-200 space-y-2">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
          <p>Loading your posted openings...</p>
        </div>
      ) : filteredJobs.length > 0 ? (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const isClosed = job.status === 'closed';
            const skills = Array.isArray(job.required_skills)
              ? job.required_skills
              : (job.required_skills || '').split(',').map((s) => s.trim()).filter(Boolean);

            return (
              <div
                key={job.id}
                className={`p-5 rounded-3xl border transition-all ${
                  isClosed
                    ? 'bg-slate-50/70 border-slate-200 opacity-80'
                    : 'bg-white border-slate-200 hover:border-blue-300 shadow-xs hover:shadow-md'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left: Job Meta */}
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex items-center space-x-3 flex-wrap gap-y-1">
                      <h3 className="text-base font-black text-slate-900 tracking-tight">
                        {job.title}
                      </h3>

                      {/* Status Badge */}
                      {isClosed ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-black">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                          <span>Closed (No Applications)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Active / Published</span>
                        </span>
                      )}

                      <span className="text-[11px] text-slate-400">
                        Posted {new Date(job.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Quick Specs */}
                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
                      <span className="flex items-center space-x-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.company || 'Your Company'}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.location || 'Remote'}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.job_type || 'Full-time'} ({job.work_mode || 'Remote'})</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.experience_level || '0-2 Years'}</span>
                      </span>
                    </div>

                    {/* Skills Tags */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {skills.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: Applicant stats & Action Buttons */}
                  <div className="flex items-center space-x-2.5 flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    {/* View Candidates pill */}
                    <button
                      type="button"
                      onClick={() => onNavigateToCandidates && onNavigateToCandidates(job)}
                      className="px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
                      title="View candidate pipeline for this role"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>{job.applicant_count || 0} Applicants</span>
                    </button>

                    {/* Edit Details */}
                    <button
                      type="button"
                      onClick={() => openEditModal(job)}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
                      title="Edit job opening details"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Edit</span>
                    </button>

                    {/* Toggle Status (Close / Reopen) */}
                    <button
                      type="button"
                      onClick={() => handleToggleJobStatus(job)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                        isClosed
                          ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200'
                      }`}
                      title={isClosed ? 'Reopen opening to candidate feeds' : 'Close applications for this role'}
                    >
                      {isClosed ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Reopen</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Close Applications</span>
                        </>
                      )}
                    </button>

                    {/* Delete Job button */}
                    <button
                      type="button"
                      onClick={() => setDeletingJob(job)}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                      title="Permanently remove job opening"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
            <Briefcase className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black text-slate-900">
              {searchQuery || statusFilter !== 'all'
                ? 'No matching posted openings found'
                : "You haven't posted any jobs yet"}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || statusFilter !== 'all'
                ? 'Try clearing your search term or status filter to see all your posted openings.'
                : 'Publish job openings using the Post a Job studio to start receiving verified candidate applications.'}
            </p>
          </div>

          {searchQuery || statusFilter !== 'all' ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onNavigateToPostJob}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Your First Opening</span>
            </button>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT JOB MODAL */}
      {/* ========================================================================= */}
      {editingJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8 space-y-6 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Edit Job Opening Details
                </h3>
                <p className="text-xs text-slate-500">
                  Changes will update live across candidate search feeds and applicant views
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Job Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Grid: Location & Work Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editFormData.location}
                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Mode
                  </label>
                  <select
                    value={editFormData.work_mode}
                    onChange={(e) => setEditFormData({ ...editFormData, work_mode: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>

              {/* Grid: Job Type & Experience Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Job Type
                  </label>
                  <select
                    value={editFormData.job_type}
                    onChange={(e) => setEditFormData({ ...editFormData, job_type: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Experience Level
                  </label>
                  <input
                    type="text"
                    value={editFormData.experience_level}
                    onChange={(e) => setEditFormData({ ...editFormData, experience_level: e.target.value })}
                    placeholder="e.g. 0-2 Years / Senior"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Grid: Salary Min, Salary Max, Vacancies */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Min Salary (LPA / INR)
                  </label>
                  <input
                    type="number"
                    value={editFormData.salary_min}
                    onChange={(e) => setEditFormData({ ...editFormData, salary_min: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Max Salary (LPA / INR)
                  </label>
                  <input
                    type="number"
                    value={editFormData.salary_max}
                    onChange={(e) => setEditFormData({ ...editFormData, salary_max: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Application Status
                  </label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="published">Published (Accepting)</option>
                    <option value="closed">Closed (No New Applications)</option>
                  </select>
                </div>
              </div>

              {/* Required Skills Editor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Required Technical Skills
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={editSkillInput}
                    onChange={(e) => setEditSkillInput(e.target.value)}
                    placeholder="Add a required skill (e.g. React, Node.js)"
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addEditSkill(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addEditSkill}
                    className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 transition-colors"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 min-h-12 items-center">
                  {editFormData.required_skills?.length > 0 ? (
                    editFormData.required_skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center space-x-1 px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold"
                      >
                        <span>{s}</span>
                        <button
                          type="button"
                          onClick={() => removeEditSkill(s)}
                          className="hover:text-rose-600 font-black ml-1 text-sm"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">No skills added yet</span>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Description & Scope
                </label>
                <textarea
                  rows={4}
                  required
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center space-x-1.5"
                >
                  {savingEdit ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Job Details</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE CONFIRMATION DIALOG */}
      {/* ========================================================================= */}
      {deletingJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-900">
                Remove Job Opening?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently remove <strong className="font-extrabold text-slate-800">"{deletingJob.title}"</strong>?
                This will close all incoming applications and delete the listing permanently.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingJob(null)}
                disabled={deletingLoading}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors"
              >
                Keep Opening
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deletingLoading}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition-all flex items-center space-x-1.5"
              >
                {deletingLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Removing...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Confirm & Remove</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
