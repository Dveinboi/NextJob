import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Search,
  MapPin,
  Briefcase,
  DollarSign,
  Filter,
  CheckCircle2,
  Bookmark,
  ChevronDown,
  Sparkles,
  ArrowLeft,
  Building2
} from 'lucide-react';

export default function ScreenJobSearchListings({
  onSelectJob,
  onApplyJob,
  onBack,
  onNavigateToRecruiters,
  initialSearch = '',
  appliedJobIdsProp = []
}) {
  const { profile } = useAuth();
  const [search, setSearch] = useState(initialSearch);
  const [locationFilter, setLocationFilter] = useState('All');
  const [expFilter, setExpFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [tabFilter, setTabFilter] = useState('matching'); // 'matching' | 'saved'
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialSearch !== undefined && initialSearch !== '') {
      setSearch(initialSearch);
      fetchLiveJobs(initialSearch);
    } else {
      fetchLiveJobs();
    }
    fetchSavedJobs();
    fetchAppliedJobs();
  }, [initialSearch]);

  useEffect(() => {
    fetchLiveJobs(search);
  }, [locationFilter, typeFilter]);

  const fetchAppliedJobs = async () => {
    try {
      const res = await api.getMyApplications();
      if (res.success && res.data) {
        setAppliedJobIds(res.data.map((item) => item.job_id || item.jobs?.id).filter(Boolean));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const res = await api.getMySavedJobs();
      if (res.success && res.data) {
        setSavedJobs(res.data.map((item) => item.job_id || item.id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLiveJobs = async (customSearch = search) => {
    setLoading(true);
    try {
      const params = {};
      if (customSearch && customSearch.trim()) params.search = customSearch.trim();
      if (locationFilter !== 'All') params.location = locationFilter;

      const res = await api.getJobs(params);
      if (res.success) {
        setJobs(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLiveJobs();
  };

  const candidateSkills = (profile?.skills || []).map((s) => s.toLowerCase().trim()).filter(Boolean);
  const candidateRole = (profile?.headline || profile?.desired_role || '').toLowerCase().trim();

  const doesJobMatchCandidate = (j) => {
    if (!j) return false;
    const jobSkills = Array.isArray(j.required_skills)
      ? j.required_skills.map((s) => s.toLowerCase().trim()).filter(Boolean)
      : (j.required_skills || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);

    const hasSkillMatch = candidateSkills.some((cs) =>
      jobSkills.some((js) => js.includes(cs) || cs.includes(js))
    );

    const jobTitle = (j.title || '').toLowerCase();
    const jobCategory = (j.category || '').toLowerCase();
    const hasRoleMatch = Boolean(
      candidateRole && (jobTitle.includes(candidateRole) || candidateRole.includes(jobTitle) || jobCategory.includes(candidateRole))
    );

    const hasScoreMatch = (j.match?.overall || j.matchScore || 0) >= 30;

    return hasSkillMatch || hasRoleMatch || hasScoreMatch;
  };

  const isSearching = Boolean(search.trim());

  const filteredJobs = jobs.filter((j) => {
    // Job Type filter
    if (typeFilter !== 'All' && j.job_type?.toLowerCase() !== typeFilter.toLowerCase()) {
      return false;
    }

    // Saved tab filter
    if (tabFilter === 'saved') {
      return savedJobs.includes(j.id);
    }

    // If searching (searching company for any openings for any role)
    if (isSearching) {
      const q = search.trim().toLowerCase();
      const matchCompany = (j.company || '').toLowerCase().includes(q);
      const matchTitle = (j.title || '').toLowerCase().includes(q);
      const matchCategory = (j.category || '').toLowerCase().includes(q);
      const matchDesc = (j.description || '').toLowerCase().includes(q);
      const matchSkills = (Array.isArray(j.required_skills) ? j.required_skills.join(' ') : (j.required_skills || '')).toLowerCase().includes(q);
      return matchCompany || matchTitle || matchCategory || matchDesc || matchSkills;
    }

    // When not searching: ONLY show if it matches candidate profile!
    return doesJobMatchCandidate(j);
  });

  const toggleBookmark = async (e, id) => {
    e.stopPropagation();
    const isSaved = savedJobs.includes(id);
    setSavedJobs((prev) =>
      isSaved ? prev.filter((item) => item !== id) : [...prev, id]
    );
    try {
      if (isSaved) {
        await api.unsaveJob(id);
      } else {
        await api.saveJob(id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Page Title */}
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
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Explore Jobs
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Find matching career opportunities customized to your profile
          </p>
        </div>
      </div>

      {/* Profile Matching & Saved Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => {
            setTabFilter('matching');
            setSearch('');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            tabFilter === 'matching' && !isSearching
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Matching My Profile</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${tabFilter === 'matching' && !isSearching ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {jobs.filter(doesJobMatchCandidate).length}
          </span>
        </button>

        {isSearching && (
          <div className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs animate-in fade-in">
            <Search className="w-3.5 h-3.5" />
            <span>Search: "{search}"</span>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                fetchLiveJobs('');
              }}
              className="ml-1 hover:text-rose-200 text-sm font-black"
              title="Clear search"
            >
              ×
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setTabFilter('saved')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            tabFilter === 'saved'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${tabFilter === 'saved' ? 'fill-white' : ''}`} />
          <span>Saved Jobs</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${tabFilter === 'saved' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {savedJobs.length}
          </span>
        </button>

        {onNavigateToRecruiters && (
          <button
            type="button"
            onClick={onNavigateToRecruiters}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 transition-all sm:ml-auto cursor-pointer shadow-2xs"
          >
            <Building2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Search by Recruiter & Company →</span>
          </button>
        )}
      </div>

      {/* Search Input for Company / Role */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company (e.g. BrokeNoMore) or any role for openings..."
          className="w-full pl-11 pr-24 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all"
        >
          Search
        </button>
      </form>

      {/* Helper Guidance Pill */}
      <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-100 text-xs text-blue-900 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
          <span>
            {isSearching ? (
              <span>Showing all recruiter openings matching company or role <strong className="font-black underline">"{search}"</strong> regardless of skill match.</span>
            ) : (
              <span>Showing recruiter jobs matching your profile (<strong className="font-black">{candidateSkills.slice(0, 3).join(', ') || 'No skills listed'}</strong>). Search above for any company name to view all their openings.</span>
            )}
          </span>
        </div>
        {isSearching && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              fetchLiveJobs('');
            }}
            className="text-[11px] font-black text-blue-700 hover:underline flex-shrink-0 ml-2"
          >
            Clear Search
          </button>
        )}
      </div>

      {/* Filter Bar (Location | Experience | Job Type | Sort by: Relevance) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-slate-600">
        <div className="flex flex-wrap items-center gap-2">
          {/* Location */}
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="All">Location: All</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Remote">Remote</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Pune">Pune</option>
          </select>

          {/* Job Type */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="All">Job Type: All</option>
            <option value="Internship">Internship</option>
            <option value="Full-time">Full-time</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-bold">
          Showing: <span className="text-blue-600 font-extrabold">{filteredJobs.length} Live Openings</span>
        </div>
      </div>

      {/* Job Listings Cards Stack */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200 animate-pulse">
          Loading live opportunities...
        </div>
      ) : filteredJobs.length > 0 ? (
        <div className="space-y-3.5">
          {filteredJobs.map((job) => {
            const matchScore = job.match?.overall || 85;
            const skills = Array.isArray(job.required_skills)
              ? job.required_skills
              : (job.required_skills || '').split(',').map((s) => s.trim()).filter(Boolean);

            const salaryText =
              job.salary_min && job.salary_max
                ? `₹${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`
                : job.salary_min
                ? `₹${job.salary_min.toLocaleString()}`
                : 'Competitive';

            return (
              <div
                key={job.id}
                onClick={() => onSelectJob && onSelectJob(job)}
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-4">
                    <img
                      src={job.company_logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80'}
                      alt={job.company}
                      className="w-12 h-12 rounded-2xl p-1.5 bg-slate-50 border border-slate-200 object-contain flex-shrink-0"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/48x48?text=Job';
                      }}
                    />

                    <div className="space-y-1">
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {job.title}
                      </h3>

                      <div className="text-xs font-medium text-slate-500 flex items-center space-x-2">
                        <span className="font-bold text-slate-700">{job.company}</span>
                        <span>•</span>
                        <span>{job.location}</span>
                        <span>•</span>
                        <span>{job.experience_level || '0-2 yrs'}</span>
                        <span>•</span>
                        <span>{job.job_type || 'Full-time'}</span>
                      </div>

                      {/* Skills tags */}
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {skills.slice(0, 4).map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold"
                          >
                            {s}
                          </span>
                        ))}
                        <span className="text-xs font-bold text-slate-600 ml-2">
                          {salaryText}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Match Badge + Apply Button */}
                  <div className="flex flex-col items-end space-y-2.5 flex-shrink-0">
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-black border border-emerald-200">
                        {matchScore}% match
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleBookmark(e, job.id)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        <Bookmark
                          className={`w-4 h-4 ${
                            savedJobs.includes(job.id) ? 'fill-blue-600 text-blue-600' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {(appliedJobIds.includes(job.id) || appliedJobIdsProp.includes(job.id)) ? (
                      <span className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center space-x-1.5 shadow-2xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Applied</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onApplyJob && onApplyJob(job);
                        }}
                        className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
          {tabFilter === 'saved' ? (
            <>
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-extrabold text-sm text-slate-800">No saved jobs yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Bookmark openings you're interested in by clicking the bookmark icon on any job card.
              </p>
              <button
                type="button"
                onClick={() => setTabFilter('matching')}
                className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors"
              >
                View Matching Openings
              </button>
            </>
          ) : isSearching ? (
            <>
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-extrabold text-sm text-slate-800">
                No recruiter openings found for "{search}"
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                No recruiter has uploaded an opening matching this company or role yet. Try searching for another company or clear your search to see openings tailored to your profile.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  fetchLiveJobs('');
                }}
                className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors"
              >
                Clear Search & Show Matching Jobs
              </button>
            </>
          ) : (
            <>
              <Sparkles className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-extrabold text-sm text-slate-800">
                {jobs.length > 0
                  ? 'No recruiter openings matching your profile yet'
                  : 'No recruiter jobs published yet'}
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                {jobs.length > 0
                  ? `Only jobs matching your profile skills (${candidateSkills.slice(0, 3).join(', ') || 'add skills in profile'}) appear here. You can also search for any company name above to view all their openings.`
                  : 'When recruiters publish openings matching your skills, they will automatically appear here.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLocationFilter('All');
                  setTypeFilter('All');
                }}
                className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors"
              >
                Reset Filters
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
