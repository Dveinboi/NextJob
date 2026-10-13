import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Building2,
  Search,
  Globe,
  Briefcase,
  MapPin,
  DollarSign,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Users,
  Sparkles,
  Layers,
  ChevronDown,
  X
} from 'lucide-react';

export default function ScreenRecruiterDirectory({
  onSelectJob,
  onApplyJob,
  onBack,
  appliedJobIds = [],
  initialSearch = ''
}) {
  const [allRecruiters, setAllRecruiters] = useState([]);
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companySearch, setCompanySearch] = useState(initialSearch || '');
  const [roleSearch, setRoleSearch] = useState('');

  useEffect(() => {
    fetchDirectory(initialSearch || '', roleSearch);
  }, []);

  useEffect(() => {
    if (initialSearch !== undefined && initialSearch !== '') {
      setCompanySearch(initialSearch);
      fetchDirectory(initialSearch, roleSearch);
    }
  }, [initialSearch]);

  const applyClientFilter = (list, compQ, roleQ) => {
    let result = list;
    if (compQ.trim()) {
      const q = compQ.trim().toLowerCase();
      result = result.filter((r) => {
        const matchesComp = (r.company_name || '').toLowerCase().includes(q);
        const matchesRecruiter = (r.name || '').toLowerCase().includes(q);
        const matchesJob = Array.isArray(r.jobs) && r.jobs.some(
          (j) => (j.title || '').toLowerCase().includes(q) || (j.company || '').toLowerCase().includes(q)
        );
        return matchesComp || matchesRecruiter || matchesJob;
      });
    }
    if (roleQ.trim()) {
      const rq = roleQ.trim().toLowerCase();
      result = result.filter((r) =>
        Array.isArray(r.jobs) && r.jobs.some((j) => (j.title || '').toLowerCase().includes(rq))
      );
    }
    return result;
  };

  const handleCompanyInputChange = (val) => {
    setCompanySearch(val);
    setRecruiters(applyClientFilter(allRecruiters, val, roleSearch));
  };

  const handleRoleInputChange = (val) => {
    setRoleSearch(val);
    setRecruiters(applyClientFilter(allRecruiters, companySearch, val));
  };

  const fetchDirectory = async (company = companySearch, role = roleSearch) => {
    setLoading(true);
    try {
      const res = await api.getRecruitersDirectory({
        company: company.trim(),
        role: role.trim()
      });
      if (res.success && res.data) {
        setAllRecruiters(res.data);
        setRecruiters(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDirectory(companySearch, roleSearch);
  };

  const handleClearFilters = () => {
    setCompanySearch('');
    setRoleSearch('');
    fetchDirectory('', '');
  };

  const totalOpenings = recruiters.reduce((acc, curr) => acc + (curr.total_openings || 0), 0);

  return (
    <div className="space-y-6 text-left">
      {/* Top Header */}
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
                Recruiters & Companies
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-black">
                {recruiters.length} Companies
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Explore verified recruiters, discover hiring organizations, and search openings by company and role
            </p>
          </div>
        </div>
      </div>

      {/* Dual Search Filter Bar: Company Name & Role */}
      <form onSubmit={handleSearchSubmit} className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Company Search Input */}
          <div className="sm:col-span-5 relative">
            <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={companySearch}
              onChange={(e) => handleCompanyInputChange(e.target.value)}
              placeholder="Search by company name (e.g. Google, TechWave, BrokeNoMore)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Role / Position Search Input */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={roleSearch}
              onChange={(e) => handleRoleInputChange(e.target.value)}
              placeholder="Search by role / position (e.g. Frontend, SDE, React)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="sm:col-span-2 flex items-center space-x-2">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer text-center"
            >
              Search
            </button>
            {(companySearch || roleSearch) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all cursor-pointer"
                title="Clear Filters"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Quick summary metrics */}
        <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500 font-semibold border-t border-slate-100">
          <span>Found {recruiters.length} hiring partner{recruiters.length === 1 ? '' : 's'} with {totalOpenings} active opening{totalOpenings === 1 ? '' : 's'}</span>
          {(companySearch || roleSearch) && (
            <span className="text-blue-600 font-bold">Filtered results</span>
          )}
        </div>
      </form>

      {/* Directory Listings */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-400">Loading verified recruiters & company openings...</p>
        </div>
      ) : recruiters.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-3">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800">No recruiters or companies found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your company name or role search terms to find available hiring partners.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs hover:bg-blue-100 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {recruiters.map((recruiter) => {
            return (
              <div
                key={recruiter.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:border-slate-300 transition-all space-y-5"
              >
                {/* Company & Recruiter Profile Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-start space-x-4">
                    <img
                      src={recruiter.company_logo}
                      alt={recruiter.company_name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(recruiter.company_name)}&background=0284c7&color=fff`;
                      }}
                      className="w-14 h-14 rounded-2xl object-contain p-1 border border-slate-200 shadow-xs bg-white flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h2 className="text-lg font-black text-slate-900">
                          {recruiter.company_name}
                        </h2>
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verified</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium">
                        <span className="font-bold text-slate-700">
                          {recruiter.name}
                        </span>
                        {recruiter.designation && (
                          <>
                            <span>•</span>
                            <span>{recruiter.designation}</span>
                          </>
                        )}
                        <span>•</span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                          {recruiter.industry}
                        </span>
                        <span>•</span>
                        <span>{recruiter.company_size}</span>
                      </div>

                      {recruiter.bio && (
                        <p className="text-xs text-slate-500 pt-1 line-clamp-2 max-w-2xl">
                          {recruiter.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  {recruiter.company_website && (
                    <a
                      href={recruiter.company_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex-shrink-0"
                    >
                      <Globe className="w-3.5 h-3.5 text-blue-600" />
                      <span>Visit Website</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  )}
                </div>

                {/* Posted Openings by this Recruiter */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Active Openings ({recruiter.jobs.length})</span>
                    </h3>
                  </div>

                  {recruiter.jobs.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 text-xs text-slate-400 font-medium text-center">
                      No active openings currently published by this recruiter.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {recruiter.jobs.map((job) => {
                        const isApplied = appliedJobIds.includes(job.id);
                        const skills = Array.isArray(job.required_skills)
                          ? job.required_skills
                          : (job.required_skills || '').split(',').map((s) => s.trim()).filter(Boolean);

                        const salaryText = job.salary_min && job.salary_max
                          ? `₹${job.salary_min.toLocaleString()} - ₹${job.salary_max.toLocaleString()}`
                          : job.salary_min
                          ? `₹${job.salary_min.toLocaleString()}`
                          : 'Competitive';

                        return (
                          <div
                            key={job.id}
                            className="p-4 rounded-2xl border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-white transition-all space-y-3 shadow-2xs group flex flex-col justify-between"
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                                    {job.title}
                                  </h4>
                                  <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-medium pt-0.5">
                                    <span className="flex items-center space-x-1">
                                      <MapPin className="w-3 h-3 text-slate-400" />
                                      <span>{job.location}</span>
                                    </span>
                                    <span>•</span>
                                    <span>{job.job_type}</span>
                                    <span>•</span>
                                    <span>{job.experience_level}</span>
                                  </div>
                                </div>
                                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 whitespace-nowrap">
                                  {salaryText}
                                </span>
                              </div>

                              {skills.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-1">
                                  {skills.slice(0, 3).map((s) => (
                                    <span
                                      key={s}
                                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] font-bold"
                                    >
                                      {s}
                                    </span>
                                  ))}
                                  {skills.length > 3 && (
                                    <span className="text-[10px] text-slate-400 font-bold self-center">
                                      +{skills.length - 3} more
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                              <button
                                type="button"
                                onClick={() => onSelectJob && onSelectJob(job)}
                                className="text-xs font-bold text-slate-600 hover:text-blue-600 flex items-center space-x-1 cursor-pointer"
                              >
                                <span>View Details</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>

                              {isApplied ? (
                                <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-black inline-flex items-center space-x-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Applied ✓</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onApplyJob && onApplyJob(job)}
                                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                                >
                                  Apply Now
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
