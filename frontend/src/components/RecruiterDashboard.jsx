import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Briefcase,
  Users,
  Clock,
  CheckCircle,
  PlusCircle,
  TrendingUp,
  Sparkles,
  Layers
} from 'lucide-react';

const STATUS_COLORS = {
  applied: '#6366f1',
  under_review: '#f59e0b',
  shortlisted: '#8b5cf6',
  accepted: '#10b981',
  rejected: '#f43f5e',
};

export default function RecruiterDashboard({ onNavigateToPostJob, onNavigateToApplicants }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRecruiterAnalytics().then((res) => {
      if (res.success) {
        setAnalytics(res.data);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const metrics = analytics?.metrics || {
    totalJobs: 0,
    totalApplicants: 0,
    underReview: 0,
    shortlisted: 0,
    accepted: 0,
  };

  const roleData = analytics?.roleBreakdown || [];
  const timelineData = analytics?.timelineData || [];
  const statusCounts = analytics?.statusCounts || {};

  const pieData = Object.entries(statusCounts).map(([status, count]) => ({
    name: status.replace('_', ' ').toUpperCase(),
    value: count,
    color: STATUS_COLORS[status] || '#94a3b8',
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl border border-indigo-100 dark:border-indigo-950/60">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
              Recruiter Intelligence Studio
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            Hiring Pipeline & Applicant Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time insights across open positions, applicant volume by role, and decision velocity.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onNavigateToApplicants}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center space-x-2 transition-all"
          >
            <Users className="w-4 h-4 text-indigo-500" />
            <span>Manage Candidates</span>
          </button>

          <button
            onClick={onNavigateToPostJob}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold tracking-wide shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post New Job</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Roles</span>
            <Briefcase className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {metrics.totalJobs}
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold">Active Postings</span>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Applicants</span>
            <Users className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {metrics.totalApplicants}
          </p>
          <span className="text-[11px] text-indigo-600 font-semibold">Total submissions</span>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Under Review</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {metrics.underReview}
          </p>
          <span className="text-[11px] text-amber-600 font-semibold">In Evaluation</span>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Shortlisted</span>
            <Sparkles className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {metrics.shortlisted}
          </p>
          <span className="text-[11px] text-indigo-600 font-semibold">Interview stage</span>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Offers / Hired</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {metrics.accepted}
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold">Successful hires</span>
        </div>
      </div>

      {/* Interactive Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Graph 1: Number of Applicants per Job Role (Bar Chart) */}
        <div className="glass-card rounded-3xl p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Applicants per Job Role
              </h3>
              <p className="text-xs text-slate-400">
                Number of candidates who applied for each specific role
              </p>
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg">
              Role Distribution
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis
                  dataKey="roleTitle"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(val) => (val?.length > 15 ? `${val.substring(0, 15)}...` : val)}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="applicantsCount" fill="#6366f1" radius={[8, 8, 0, 0]} name="Applicants" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 2: Daily Application Trends (Area Chart) */}
        <div className="glass-card rounded-3xl p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Application Inflow Trend
              </h3>
              <p className="text-xs text-slate-400">
                Daily candidate application volume over time
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg flex items-center space-x-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Velocity</span>
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="applicantGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="applicants"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#applicantGrad)"
                  name="Applications"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Graph 3: Pipeline Status Breakdown */}
      <div className="glass-card rounded-3xl p-6 sm:p-7 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1">
          Candidate Pipeline Health
        </h3>
        <p className="text-xs text-slate-400 mb-6">
          Ratio of applicants across review, shortlisted, and decision stages
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-6">
          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center space-x-2.5">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{item.name}</span>
                </div>
                <span className="font-extrabold text-slate-900 dark:text-white">{item.value} candidates</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
