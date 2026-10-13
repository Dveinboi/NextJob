import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Briefcase,
  FileText,
  CheckCircle,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

export default function ScreenCandidateDashboard({
  onSelectJob,
  onNavigateTab,
  onApplyJob,
  appliedJobIds = []
}) {
  const { profile } = useAuth();
  const candidateName = profile?.name
    ? profile.name.split(' ')[0]
    : profile?.email
    ? profile.email.split('@')[0]
    : 'Candidate';
  const completeness = profile?.profile_completed_percentage || 20;

  const [realJobs, setRealJobs] = useState([]);
  const [realApplications, setRealApplications] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes, notifsRes] = await Promise.allSettled([
        api.getJobs({ limit: 4 }),
        api.getMyApplications(),
        api.getNotifications()
      ]);

      if (jobsRes.status === 'fulfilled' && jobsRes.value.success) {
        setRealJobs(jobsRes.value.data || []);
      }

      let apps = [];
      if (appsRes.status === 'fulfilled' && appsRes.value.success) {
        apps = appsRes.value.data || [];
        setRealApplications(apps);
      }

      if (notifsRes.status === 'fulfilled' && notifsRes.value.success && notifsRes.value.data?.length > 0) {
        setRecentActivities(
          notifsRes.value.data.slice(0, 4).map((n) => ({
            id: n.id,
            text: n.title || n.message,
            time: new Date(n.created_at).toLocaleDateString(),
            color: 'bg-blue-500'
          }))
        );
      } else if (apps.length > 0) {
        setRecentActivities(
          apps.slice(0, 3).map((a) => ({
            id: a.id,
            text: `Application to ${a.jobs?.title || 'Job'} at ${a.jobs?.company || 'Company'} is ${a.status.replace('_', ' ')}`,
            time: new Date(a.created_at).toLocaleDateString(),
            color: a.status === 'accepted' ? 'bg-emerald-500' : 'bg-blue-500'
          }))
        );
      } else {
        setRecentActivities([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const candidateSkills = (profile?.skills || []).map((s) => s.toLowerCase().trim()).filter(Boolean);
  const candidateRole = (profile?.headline || profile?.desired_role || '').toLowerCase().trim();

  const doesJobMatchCandidate = (job) => {
    if (!job) return false;
    const jobSkills = Array.isArray(job.required_skills)
      ? job.required_skills.map((s) => s.toLowerCase().trim()).filter(Boolean)
      : (job.required_skills || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);

    const hasSkillMatch = candidateSkills.some((cs) =>
      jobSkills.some((js) => js.includes(cs) || cs.includes(js))
    );

    const jobTitle = (job.title || '').toLowerCase();
    const jobCategory = (job.category || '').toLowerCase();
    const hasRoleMatch = Boolean(
      candidateRole && (jobTitle.includes(candidateRole) || candidateRole.includes(jobTitle) || jobCategory.includes(candidateRole))
    );

    const hasScoreMatch = (job.match?.overall || job.matchScore || 0) >= 30;

    return hasSkillMatch || hasRoleMatch || hasScoreMatch;
  };

  const matchingJobs = realJobs.filter(doesJobMatchCandidate);

  const totalAppsCount = realApplications.length;
  const shortlistedCount = realApplications.filter((a) => a.status === 'shortlisted').length;
  const offersCount = realApplications.filter((a) => a.status === 'accepted').length;
  const hiredCount = realApplications.filter((a) => a.status === 'accepted').length;

  const stats = [
    {
      label: 'Applications',
      count: totalAppsCount,
      icon: FileText,
      color: 'emerald',
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-600'
    },
    {
      label: 'Shortlisted',
      count: shortlistedCount,
      icon: Sparkles,
      color: 'purple',
      bg: 'bg-purple-50 border-purple-200 text-purple-600'
    },
    {
      label: 'Offers',
      count: offersCount,
      icon: Award,
      color: 'orange',
      bg: 'bg-orange-50 border-orange-200 text-orange-600'
    },
    {
      label: 'Hired',
      count: hiredCount,
      icon: CheckCircle,
      color: 'blue',
      bg: 'bg-blue-50 border-blue-200 text-blue-600'
    }
  ];

  return (
    <div className="space-y-6 text-left">
      {/* Greeting Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
          <span>Hello, {candidateName}!</span>
          <span>👋</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Here's your live job search summary
        </p>
      </div>

      {/* 4 Stat Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`p-4 rounded-2xl border ${item.bg} flex items-center space-x-3.5 shadow-xs`}
            >
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 leading-none block">
                  {item.count}
                </span>
                <span className="text-[11px] font-bold text-slate-600">
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2-Column Split: Left (Completeness + Recent Activity) | Right (Recommended Jobs) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Profile Completeness Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                Profile Completeness
              </span>
              <span className="text-lg font-black text-blue-600">
                {completeness}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${completeness}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <p className="text-xs font-semibold text-slate-600">
                {completeness >= 80 ? 'Your profile looks great!' : 'Complete your profile to increase match rate!'}
              </p>
              <button
                onClick={() => onNavigateTab && onNavigateTab('profile')}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                Recent Activity
              </h3>
              <button
                onClick={() => onNavigateTab && onNavigateTab('applications')}
                className="text-[11px] font-bold text-blue-600 hover:underline"
              >
                View Pipeline
              </button>
            </div>

            {recentActivities.length > 0 ? (
              <div className="space-y-3">
                {recentActivities.map((act) => (
                  <div key={act.id} className="flex items-start space-x-3 text-xs">
                    <div className={`w-2 h-2 rounded-full ${act.color} mt-1.5 flex-shrink-0`} />
                    <div className="flex-1">
                      <p className="text-slate-800 font-semibold leading-snug">
                        {act.text}
                      </p>
                      <span className="text-[10px] text-slate-400">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-3 text-center">
                No recent activity yet. Applied roles and status updates will appear here.
              </p>
            )}
          </div>
        </div>

        {/* Right Column (7 cols): Recommended For You */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">
                Recommended For You
              </h2>
            </div>
            <button
              onClick={() => onNavigateTab && onNavigateTab('jobs')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Explore all jobs →
            </button>
          </div>

          {/* Job Cards */}
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 animate-pulse bg-white rounded-2xl border border-slate-200">
              Loading verified openings...
            </div>
          ) : matchingJobs.length > 0 ? (
            <div className="space-y-3">
              {matchingJobs.map((job) => {
                const matchScore = job.match?.overall || 85;
                const skillsList = Array.isArray(job.required_skills)
                  ? job.required_skills
                  : (job.required_skills || '').split(',').map((s) => s.trim()).filter(Boolean);

                return (
                  <div
                    key={job.id}
                    onClick={() => onSelectJob && onSelectJob(job)}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start space-x-3">
                        <img
                          src={job.company_logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80'}
                          alt={job.company}
                          className="w-10 h-10 rounded-xl p-1 bg-slate-50 border border-slate-200 object-contain flex-shrink-0"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://placehold.co/40x40?text=Job';
                          }}
                        />

                        <div>
                          <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {job.title}
                          </h3>
                          <p className="text-xs font-medium text-slate-500">
                            {job.company} • {job.location} • {job.job_type || 'Full-time'}
                          </p>

                          {/* Skills Tags */}
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {skillsList.slice(0, 3).map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Match Score Badge + Apply Button */}
                      <div className="flex flex-col items-end space-y-2 flex-shrink-0">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-black border border-emerald-200">
                          {matchScore}% match
                        </span>

                        {(appliedJobIds.includes(job.id) || realApplications.some((a) => a.job_id === job.id || a.jobs?.id === job.id)) ? (
                          <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center space-x-1.5 shadow-2xs">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Applied</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onApplyJob && onApplyJob(job);
                            }}
                            className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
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
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Briefcase className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-800">
                {realJobs.length > 0
                  ? 'No openings matching your current profile'
                  : 'No recruiter jobs published yet'}
              </p>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto leading-relaxed">
                {realJobs.length > 0
                  ? `Recruiter openings are filtered to match your profile skills (${candidateSkills.slice(0, 3).join(', ') || 'add skills in profile'}). You can search for any company directly in Explore Jobs.`
                  : 'When recruiters publish openings matching your skills, they will automatically appear here.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('jobs')}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
              >
                <span>Search all company openings →</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
