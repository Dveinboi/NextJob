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
  Users,
  Award,
  Clock,
  Briefcase,
  TrendingUp,
  Calendar,
  Layers,
  Inbox
} from 'lucide-react';

export default function ScreenRecruiterAnalyticsDashboard() {
  const [dateRange, setDateRange] = useState('30d');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.getRecruiterAnalytics();
      if (res.success) {
        setAnalytics(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const metricsData = analytics?.metrics || {
    totalJobs: 0,
    totalApplicants: 0,
    underReview: 0,
    shortlisted: 0,
    accepted: 0
  };

  const metrics = [
    {
      label: 'Total Applicants',
      value: metricsData.totalApplicants || 0,
      icon: Users,
      color: 'blue'
    },
    {
      label: 'Hired / Accepted',
      value: metricsData.accepted || 0,
      icon: Award,
      color: 'emerald'
    },
    {
      label: 'Shortlisted',
      value: metricsData.shortlisted || 0,
      icon: Clock,
      color: 'amber'
    },
    {
      label: 'Open Positions',
      value: metricsData.totalJobs || 0,
      icon: Briefcase,
      color: 'purple'
    }
  ];

  // Bar chart: Applicants per Role
  const roleData = (analytics?.roleBreakdown || []).map((r) => ({
    name: r.roleTitle || r.category || 'Role',
    applicants: r.applicantsCount || 0
  }));

  // Area chart: Trend data
  const trendData = (analytics?.timelineData || []).map((t) => ({
    date: t.date || 'Day',
    applied: t.count || 0
  }));

  // Donut chart: Pipeline Status
  const statusCounts = analytics?.statusCounts || {};
  const donutData = [
    { name: 'Applied', value: statusCounts.applied || 0, color: '#3b82f6' },
    { name: 'Under Review', value: statusCounts.under_review || 0, color: '#f59e0b' },
    { name: 'Shortlisted', value: statusCounts.shortlisted || 0, color: '#8b5cf6' },
    { name: 'Accepted', value: statusCounts.accepted || 0, color: '#10b981' },
    { name: 'Rejected', value: statusCounts.rejected || 0, color: '#f43f5e' }
  ].filter((d) => d.value > 0);

  const hasData = metricsData.totalApplicants > 0 || metricsData.totalJobs > 0;

  return (
    <div className="space-y-6 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Analytics Command Center
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Live applicant recruitment velocity, talent sourcing metrics and funnel conversion
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer shadow-xs"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">{m.label}</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-baseline space-x-2">
                <span className="text-2xl sm:text-3xl font-black text-slate-900">
                  {m.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200 animate-pulse">
          Loading live recruiter analytics...
        </div>
      ) : !hasData ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
          <Inbox className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-sm text-slate-800">No applicants yet</h3>
          <p className="text-xs text-slate-400">
            Publish openings via the Post a Job studio to start tracking live candidate analytics and charts!
          </p>
        </div>
      ) : (
        /* 3 Charts Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart 1: Applicants per Role */}
          <div className="lg:col-span-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Applicants per Role
            </h3>
            <div className="h-60 w-full">
              {roleData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roleData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        borderRadius: '12px',
                        color: '#fff',
                        border: 'none',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="applicants" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No role data available
                </div>
              )}
            </div>
          </div>

          {/* Chart 2: Application Trend */}
          <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Application Trend
            </h3>
            <div className="h-60 w-full">
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="appliedGradLive" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        borderRadius: '12px',
                        color: '#fff',
                        border: 'none',
                        fontSize: '12px'
                      }}
                    />
                    <Area type="monotone" dataKey="applied" stroke="#3b82f6" strokeWidth={2} fill="url(#appliedGradLive)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No trend data in this period
                </div>
              )}
            </div>
          </div>

          {/* Chart 3: Pipeline Status Donut */}
          <div className="lg:col-span-3 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Pipeline Status
            </h3>

            <div className="h-44 w-full relative flex items-center justify-center">
              {donutData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {donutData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderRadius: '12px',
                          color: '#fff',
                          border: 'none',
                          fontSize: '11px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-base font-black text-slate-900 leading-none">
                      {metricsData.totalApplicants}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold">Total</span>
                  </div>
                </>
              ) : (
                <div className="text-xs text-slate-400">No applicants yet</div>
              )}
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-1 text-[10px] font-semibold text-slate-600">
              {donutData.map((item) => (
                <div key={item.name} className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
