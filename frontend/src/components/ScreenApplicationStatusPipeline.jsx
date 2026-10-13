import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  Building2,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Inbox,
  ArrowLeft
} from 'lucide-react';

export default function ScreenApplicationStatusPipeline({ onBack }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [applications, setApplications] = useState([]);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await api.getMyApplications();
      if (res.success && res.data) {
        setApplications(res.data);
        if (res.data.length > 0) {
          setSelectedAppId(res.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusMeta = (status) => {
    switch (status) {
      case 'under_review':
        return {
          label: 'Under Review',
          color: 'bg-amber-100 text-amber-800 border-amber-200'
        };
      case 'shortlisted':
        return {
          label: 'Shortlisted',
          color: 'bg-purple-100 text-purple-800 border-purple-200'
        };
      case 'accepted':
        return {
          label: 'Accepted',
          color: 'bg-emerald-100 text-emerald-800 border-emerald-200'
        };
      case 'hired':
        return {
          label: 'Hired 🎉',
          color: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-extrabold shadow-xs'
        };
      case 'rejected':
        return {
          label: 'Rejected',
          color: 'bg-rose-100 text-rose-800 border-rose-200'
        };
      default:
        return {
          label: 'Applied',
          color: 'bg-blue-100 text-blue-800 border-blue-200'
        };
    }
  };

  const filterTabs = [
    { label: 'All', count: applications.length },
    { label: 'Applied', count: applications.filter((a) => a.status === 'applied').length },
    { label: 'Under Review', count: applications.filter((a) => a.status === 'under_review').length },
    { label: 'Shortlisted', count: applications.filter((a) => a.status === 'shortlisted').length },
    { label: 'Hired', count: applications.filter((a) => a.status === 'hired').length },
    { label: 'Accepted', count: applications.filter((a) => a.status === 'accepted').length },
    { label: 'Rejected', count: applications.filter((a) => a.status === 'rejected').length }
  ];

  const filteredApps = applications.filter((app) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Applied') return app.status === 'applied';
    if (activeFilter === 'Under Review') return app.status === 'under_review';
    if (activeFilter === 'Shortlisted') return app.status === 'shortlisted';
    if (activeFilter === 'Hired') return app.status === 'hired';
    if (activeFilter === 'Accepted') return app.status === 'accepted';
    if (activeFilter === 'Rejected') return app.status === 'rejected';
    return true;
  });

  const selectedApp = applications.find((a) => a.id === selectedAppId) || filteredApps[0];

  const buildTimeline = (app) => {
    if (!app) return [];
    const dateStr = new Date(app.applied_at || app.created_at || Date.now()).toLocaleDateString();
    return [
      {
        label: 'Applied',
        date: dateStr,
        completed: true,
        note: `Application submitted to ${app.jobs?.company || 'Company'}.`
      },
      {
        label: 'Under Review',
        date: app.status !== 'applied' ? 'Reviewed' : 'Pending',
        completed: app.status !== 'applied',
        note: 'Hiring team evaluation.'
      },
      {
        label: 'Shortlisted',
        date: ['shortlisted', 'accepted', 'hired'].includes(app.status) ? 'Passed' : 'Pending',
        completed: ['shortlisted', 'accepted', 'hired'].includes(app.status),
        note: 'Shortlisted for candidate interviews.'
      },
      {
        label: app.status === 'hired' ? 'Hired 🎉' : app.status === 'rejected' ? 'Rejected' : 'Accepted',
        date: ['accepted', 'hired', 'rejected'].includes(app.status) ? 'Completed' : 'Pending',
        completed: ['accepted', 'hired', 'rejected'].includes(app.status),
        isRejected: app.status === 'rejected',
        note: app.status === 'hired' ? '🎉 Congratulations! You have been HIRED!' : app.status === 'accepted' ? 'Offer extended!' : app.status === 'rejected' ? 'Application not selected.' : 'Final selection decision.'
      }
    ];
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
            My Applications
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Track the live review progress and interview invites for all your applications
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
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

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200 animate-pulse">
          Loading application pipeline...
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
          <Inbox className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-sm text-slate-800">No applications submitted yet</h3>
          <p className="text-xs text-slate-400">
            Browse live opportunities in Explore Jobs and apply with 1-click!
          </p>
        </div>
      ) : (
        /* 2-Column Split: Left (List of Applications) | Right (Application Progress Timeline) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Applications List (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            {filteredApps.map((app) => {
              const isSelected = selectedApp && app.id === selectedApp.id;
              const meta = getStatusMeta(app.status);
              const appliedDate = new Date(app.created_at).toLocaleDateString();

              return (
                <div
                  key={app.id}
                  onClick={() => setSelectedAppId(app.id)}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer bg-white flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-blue-500 shadow-md ring-1 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center space-x-3.5">
                    <img
                      src={app.jobs?.company_logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80'}
                      alt={app.jobs?.company || 'Company'}
                      className="w-11 h-11 rounded-2xl p-1 bg-slate-50 border border-slate-200 object-contain flex-shrink-0"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/44x44?text=Co';
                      }}
                    />
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {app.jobs?.title || 'Applied Position'}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {app.jobs?.company || 'Organization'} • Applied on {appliedDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${meta.color}`}>
                      {meta.label}
                    </span>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Application Progress Timeline (5 cols) */}
          {selectedApp && (
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                    Application Progress
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedApp.jobs?.company || 'Company'} • {selectedApp.jobs?.title || 'Job'}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${getStatusMeta(selectedApp.status).color}`}>
                  {getStatusMeta(selectedApp.status).label}
                </span>
              </div>

              {/* Stepper Timeline */}
              <div className="relative pl-6 space-y-7 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {buildTimeline(selectedApp).map((step, idx) => {
                  return (
                    <div key={idx} className="relative text-left">
                      <div
                        className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] ${
                          step.isRejected
                            ? 'bg-rose-500 ring-4 ring-rose-100'
                            : step.completed
                            ? 'bg-emerald-500 ring-4 ring-emerald-100'
                            : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        {step.isRejected ? '✕' : step.completed ? '✓' : idx + 1}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h4
                            className={`text-xs font-extrabold ${
                              step.completed ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </h4>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {step.date}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-snug">
                          {step.note}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
