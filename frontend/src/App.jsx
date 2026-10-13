import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';

// 12 Screens matching mockup exactly
import ScreenLoginWelcome from './components/ScreenLoginWelcome';
import ScreenRoleWizard from './components/ScreenRoleWizard';
import ScreenCandidateDashboard from './components/ScreenCandidateDashboard';
import ScreenJobSearchListings from './components/ScreenJobSearchListings';
import ScreenJobDetailCampus from './components/ScreenJobDetailCampus';
import ScreenApplicationStatusPipeline from './components/ScreenApplicationStatusPipeline';
import ScreenRecruiterAnalyticsDashboard from './components/ScreenRecruiterAnalyticsDashboard';
import ScreenJobPostingStudio from './components/ScreenJobPostingStudio';
import ScreenRecruiterPostedJobs from './components/ScreenRecruiterPostedJobs';
import ScreenCandidatePipelineTable from './components/ScreenCandidatePipelineTable';
import ScreenResumeInspectorModal from './components/ScreenResumeInspectorModal';
import ScreenProfileSettings from './components/ScreenProfileSettings';
import ScreenNotificationsDrawer from './components/ScreenNotificationsDrawer';
import OneClickApplyModal from './components/OneClickApplyModal';
import ScreenRecruiterDirectory from './components/ScreenRecruiterDirectory';
import ScreenCandidateSearch from './components/ScreenCandidateSearch';
import ScreenResumeJobAnalyzer from './components/ScreenResumeJobAnalyzer';
import ScreenCandidateComparisonStudio from './components/ScreenCandidateComparisonStudio';

import {
  Home,
  User,
  Bookmark,
  FileText,
  Sparkles,
  BookOpen,
  Briefcase,
  Users,
  BarChart3,
  Building2,
  Settings,
  Search,
  Bell,
  LogOut,
  ArrowRightLeft,
  CheckCircle2,
  Layers,
  ChevronDown,
  LayoutGrid,
  ArrowLeft,
  Scale
} from 'lucide-react';

export default function App() {
  const { user, profile, role, signOut, switchRole, loading } = useAuth();

  // Active view state & navigation history stack
  const [currentView, setCurrentView] = useState('login-welcome');
  const [navHistory, setNavHistory] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [inspectingCandidate, setInspectingCandidate] = useState(null);
  const [topSearch, setTopSearch] = useState('');
  const [selectedCandidatesForCompare, setSelectedCandidatesForCompare] = useState([]);

  const changeView = (nextView) => {
    if (nextView !== currentView) {
      setNavHistory((prev) => [...prev, currentView]);
      setCurrentView(nextView);
      try {
        window.history.pushState({ view: nextView }, '', '');
      } catch (_) {}
    }
  };

  const handleGoBack = () => {
    if (navHistory.length > 0) {
      const prevView = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setCurrentView(prevView);
    } else {
      const effectiveRole = localStorage.getItem('active_role') || role;
      const defaultHome = effectiveRole === 'recruiter' ? 'recruiter-analytics' : 'candidate-dashboard';
      if (currentView === 'role-wizard') {
        if (profile?.onboarding_complete) {
          setCurrentView(defaultHome);
        } else {
          signOut();
        }
      } else if (currentView !== defaultHome) {
        setCurrentView(defaultHome);
      } else {
        try {
          window.history.back();
        } catch (_) {}
      }
    }
  };

  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state?.view) {
        setCurrentView(e.state.view);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Synchronize view when auth or role changes
  useEffect(() => {
    if (!loading) {
      if (!user) {
        setCurrentView('login-welcome');
      } else if (!profile) {
        // Still loading authoritative profile, do not switch to role-wizard
        return;
      } else if (!profile.onboarding_complete) {
        setCurrentView('role-wizard');
      } else if (currentView === 'login-welcome' || currentView === 'role-wizard') {
        const effectiveRole = localStorage.getItem('active_role') || role;
        setCurrentView(effectiveRole === 'recruiter' ? 'recruiter-analytics' : 'candidate-dashboard');
      }
    }
  }, [user, profile, role, loading]);

  // Strict Role Route Guards
  useEffect(() => {
    if (!user || !profile?.onboarding_complete) return;
    const recruiterViews = ['recruiter-analytics', 'posted-jobs', 'search-candidates', 'candidate-comparison', 'job-studio', 'candidate-pipeline', 'profile-settings'];
    const candidateViews = ['candidate-dashboard', 'explore-jobs', 'recruiters-directory', 'job-detail', 'pipeline', 'resume-analyzer', 'profile-settings'];

    const effectiveRole = localStorage.getItem('active_role') || role;
    if (effectiveRole === 'recruiter') {
      if (!recruiterViews.includes(currentView)) {
        setCurrentView('recruiter-analytics');
      }
    } else {
      if (!candidateViews.includes(currentView)) {
        setCurrentView('candidate-dashboard');
      }
    }
  }, [role, user, profile?.onboarding_complete, currentView]);

  const [appliedJobIds, setAppliedJobIds] = useState([]);

  // Fetch applications when candidate is active
  useEffect(() => {
    if (user && role !== 'recruiter') {
      api.getMyApplications().then((res) => {
        if (res.success && res.data) {
          setAppliedJobIds(res.data.map((a) => a.job_id || a.jobs?.id).filter(Boolean));
        }
      }).catch(() => {});
    }
  }, [user, role]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  const handleApplySuccess = (job) => {
    triggerToast(`🎉 Application successfully submitted to ${job.company || 'the recruiter'}!`);
    if (job?.id) {
      setAppliedJobIds((prev) => (prev.includes(job.id) ? prev : [...prev, job.id]));
    }
  };

  // Seeker Navigation Items
  const seekerNavItems = [
    { id: 'candidate-dashboard', label: 'Home', icon: Home },
    { id: 'explore-jobs', label: 'Explore Jobs', icon: Briefcase },
    { id: 'resume-analyzer', label: 'Resume Analyzer', icon: Sparkles },
    { id: 'recruiters-directory', label: 'Companies & Recruiters', icon: Building2 },
    { id: 'pipeline', label: 'Applications', icon: FileText },
    { id: 'profile-settings', label: 'My Profile', icon: User }
  ];

  // Recruiter Navigation Items
  const recruiterNavItems = [
    { id: 'recruiter-analytics', label: 'Home', icon: Home },
    { id: 'posted-jobs', label: 'Posted Jobs', icon: Briefcase },
    { id: 'search-candidates', label: 'Find Candidates', icon: Search },
    { id: 'candidate-comparison', label: 'Comparison Studio', icon: Scale },
    { id: 'candidate-pipeline', label: 'Candidate Pipeline', icon: Users },
    { id: 'job-studio', label: 'Post a Job', icon: Sparkles },
    { id: 'profile-settings', label: 'Company Profile', icon: Building2 }
  ];

  const navItems = role === 'recruiter' ? recruiterNavItems : seekerNavItems;

  // Global Auth / Session Initializing Screen (Blocks flash of onboarding if user is logged in)
  if (loading || (user && !profile)) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30 animate-pulse">
          N
        </div>
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-500 dark:text-slate-400">
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span>Loading NaukriPro workspace...</span>
        </div>
      </div>
    );
  }

  // RENDER SCREEN 1 (Login / Welcome Page)
  if (currentView === 'login-welcome') {
    return (
      <ScreenLoginWelcome
        onLoginSuccess={(chosenRole, loggedInProfile) => {
          const effectiveRole = chosenRole || localStorage.getItem('active_role') || role;
          const targetProf = loggedInProfile || profile;
          if (targetProf) {
            if (!targetProf.onboarding_complete) {
              setCurrentView('role-wizard');
            } else {
              setCurrentView(effectiveRole === 'recruiter' ? 'recruiter-analytics' : 'candidate-dashboard');
            }
          }
        }}
      />
    );
  }

  // RENDER SCREEN 2 (Onboarding - Role Wizard)
  if (currentView === 'role-wizard') {
    return (
      <ScreenRoleWizard
        onBack={handleGoBack}
        onFinish={() => {
          const effectiveRole = localStorage.getItem('active_role') || role;
          if (effectiveRole === 'recruiter') {
            setCurrentView('recruiter-analytics');
            triggerToast('🏢 Recruiter profile verified! Welcome to Analytics Command Center.');
          } else {
            setCurrentView('candidate-dashboard');
            triggerToast('✨ Profile ready! Welcome to Candidate Dashboard.');
          }
        }}
      />
    );
  }

  // MAIN APPLICATION LAYOUT (Screens 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Floating Success Toast */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-white px-5 py-3.5 rounded-2xl shadow-2xl border border-emerald-400 flex items-center space-x-3 text-xs font-bold text-slate-800 animate-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Application Bar */}
      <header className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div
            onClick={() => changeView(role === 'recruiter' ? 'recruiter-analytics' : 'candidate-dashboard')}
            className="flex items-center space-x-2.5 cursor-pointer flex-shrink-0"
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/25">
              <span>N</span>
            </div>
            <span className="font-black text-xl tracking-tight text-blue-600 dark:text-blue-400">
              Naukri<span className="text-slate-900 dark:text-white">Pro</span>
            </span>
          </div>

          {/* Search Bar (Seeker Portal Only) */}
          {role !== 'recruiter' && (
            <div className="flex-1 max-w-xl mx-4 relative hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (currentView !== 'explore-jobs' && currentView !== 'recruiters-directory') {
                      changeView('explore-jobs');
                    }
                  }
                }}
                placeholder="Search company (e.g. BrokeNoMore) or role for openings..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Right Header Controls */}
          <div className="flex items-center space-x-3 flex-shrink-0">
            {/* Role Indicator & One-Click Switcher */}
            <button
              type="button"
              onClick={() => {
                const nextRole = role === 'recruiter' ? 'candidate' : 'recruiter';
                switchRole(nextRole);
                triggerToast(`Switched to ${nextRole === 'recruiter' ? 'Recruiter' : 'Candidate'} Portal`);
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
              title="Click to switch portal view"
            >
              <span>{role === 'recruiter' ? 'Recruiter Portal' : 'Candidate Portal'}</span>
              <ArrowRightLeft className="w-3.5 h-3.5 text-blue-500 ml-1" />
            </button>

            {/* Notification Bell (Screen 12 Trigger) */}
            <button
              onClick={() => setIsNotifDrawerOpen(true)}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            </button>

            {/* User Avatar */}
            <div
              onClick={() => changeView('profile-settings')}
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs cursor-pointer shadow-sm hover:ring-2 hover:ring-blue-500 transition-all"
              title="Profile & Settings"
            >
              {profile?.name ? profile.name.charAt(0).toUpperCase() : 'P'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Two-Column Layout: Left Sidebar + Center Workspace */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Left Sidebar Navigation */}
        <aside className="w-full lg:w-56 flex-shrink-0 bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm h-fit space-y-1">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3 py-1 mb-1">
            {role === 'recruiter' ? 'Recruiter Workspace' : 'Candidate Workspace'}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.label}
                onClick={() => changeView(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 space-y-1">
            <button
              onClick={signOut}
              className="w-full flex items-center space-x-3 px-3.5 py-2 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all text-left cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Center Main Work View */}
        <main className="flex-1 min-w-0">
          {/* Universal Go Back Button if not on home dashboard or has nav history */}
          {(navHistory.length > 0 || (currentView !== 'candidate-dashboard' && currentView !== 'recruiter-analytics')) && (
            <div className="mb-4">
              <button
                type="button"
                onClick={handleGoBack}
                className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-blue-600 text-xs font-bold transition-all shadow-2xs group cursor-pointer"
                title="Go back to previous page"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-600 group-hover:-translate-x-1 transition-transform" />
                <span>Go Back</span>
              </button>
            </div>
          )}

          {/* SCREEN 3: Candidate Dashboard */}
          {currentView === 'candidate-dashboard' && (
            <ScreenCandidateDashboard
              appliedJobIds={appliedJobIds}
              onSelectJob={(job) => {
                setSelectedJob(job);
                changeView('job-detail');
              }}
              onNavigateTab={(tab) => {
                if (tab === 'profile') changeView('profile-settings');
                else if (tab === 'jobs') changeView('explore-jobs');
                else if (tab === 'applications') changeView('pipeline');
              }}
              onApplyJob={(job) => setSelectedJobForApply(job)}
            />
          )}

          {/* SCREEN 4: Explore Jobs (Job Search & Listings) */}
          {currentView === 'explore-jobs' && (
            <ScreenJobSearchListings
              initialSearch={topSearch}
              appliedJobIdsProp={appliedJobIds}
              onBack={handleGoBack}
              onNavigateToRecruiters={() => changeView('recruiters-directory')}
              onSelectJob={(job) => {
                setSelectedJob(job);
                changeView('job-detail');
              }}
              onApplyJob={(job) => setSelectedJobForApply(job)}
            />
          )}

          {/* SCREEN 5: Job Detail Page (Naukri Campus Style) */}
          {currentView === 'job-detail' && (
            <ScreenJobDetailCampus
              job={selectedJob}
              isAppliedProp={selectedJob?.id ? appliedJobIds.includes(selectedJob.id) : false}
              onBack={handleGoBack}
              onApply={(job) => setSelectedJobForApply(job)}
              onSelectSimilar={(job) => setSelectedJob(job)}
              onAnalyzeResume={(job) => {
                setSelectedJob(job);
                changeView('resume-analyzer');
              }}
            />
          )}

          {/* SCREEN 6: Application Status Pipeline */}
          {currentView === 'pipeline' && (
            <ScreenApplicationStatusPipeline onBack={handleGoBack} />
          )}

          {/* SCREEN: AI Resume vs Job Description Analyzer */}
          {currentView === 'resume-analyzer' && (
            <ScreenResumeJobAnalyzer
              initialJob={selectedJob}
              onBack={handleGoBack}
              onApplyJob={(job) => setSelectedJobForApply(job)}
            />
          )}

          {/* SCREEN: Seekers Looking for Recruiters & Companies */}
          {currentView === 'recruiters-directory' && (
            <ScreenRecruiterDirectory
              initialSearch={topSearch}
              onBack={handleGoBack}
              appliedJobIds={appliedJobIds}
              onSelectJob={(job) => {
                setSelectedJob(job);
                changeView('job-detail');
              }}
              onApplyJob={(job) => setSelectedJobForApply(job)}
            />
          )}

          {/* SCREEN 7: Recruiter Dashboard (Analytics Command Center) */}
          {currentView === 'recruiter-analytics' && (
            <ScreenRecruiterAnalyticsDashboard onBack={handleGoBack} />
          )}

          {/* SCREEN: Recruiter Posted Jobs */}
          {currentView === 'posted-jobs' && (
            <ScreenRecruiterPostedJobs
              initialSearch={topSearch}
              onBack={handleGoBack}
              onNavigateToPostJob={() => changeView('job-studio')}
              onNavigateToCandidates={(job) => changeView('candidate-pipeline')}
            />
          )}

          {/* SCREEN: Recruiters Searching Candidates & Inviting to Apply */}
          {currentView === 'search-candidates' && (
            <ScreenCandidateSearch
              initialSearch={topSearch}
              onBack={handleGoBack}
              onTriggerToast={triggerToast}
            />
          )}

          {/* SCREEN 8: Job Posting Studio */}
          {currentView === 'job-studio' && (
            <ScreenJobPostingStudio
              onBack={handleGoBack}
              onSuccess={() => {
                triggerToast('Opening published live!');
                changeView('posted-jobs');
              }}
            />
          )}

          {/* SCREEN 9: Candidate Pipeline Table */}
          {currentView === 'candidate-pipeline' && (
            <ScreenCandidatePipelineTable
              onBack={handleGoBack}
              onNavigateToComparison={(cands) => {
                setSelectedCandidatesForCompare(cands || []);
                changeView('candidate-comparison');
              }}
            />
          )}

          {/* SCREEN: Recruiter Candidate Comparison Studio & Bulk Shortlisting Engine */}
          {currentView === 'candidate-comparison' && (
            <ScreenCandidateComparisonStudio
              onBack={handleGoBack}
              initialSelectedCandidates={selectedCandidatesForCompare}
              onTriggerToast={triggerToast}
            />
          )}

          {/* SCREEN 11: Profile & Settings (With Mandatory Logo & Website) */}
          {currentView === 'profile-settings' && (
            <ScreenProfileSettings onBack={handleGoBack} />
          )}
        </main>
      </div>

      {/* SCREEN 10: Standalone Resume Inspector Modal (if triggered directly) */}
      <ScreenResumeInspectorModal
        candidate={inspectingCandidate}
        isOpen={Boolean(inspectingCandidate)}
        onClose={() => setInspectingCandidate(null)}
        onUpdateStatus={(id, status) => {
          triggerToast(`Candidate moved to status: ${status}`);
        }}
      />

      {/* SCREEN 12: Notifications Drawer */}
      <ScreenNotificationsDrawer
        isOpen={isNotifDrawerOpen}
        onClose={() => setIsNotifDrawerOpen(false)}
      />

      {/* 1-Click Fast Apply Modal */}
      <OneClickApplyModal
        job={selectedJobForApply}
        isOpen={Boolean(selectedJobForApply)}
        onClose={() => setSelectedJobForApply(null)}
        onSuccess={handleApplySuccess}
        openProfileModal={() => setCurrentView('profile-settings')}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 mt-12">
        <p>© 2026 NaukriPro. Built with React, Express, Supabase & Google OAuth.</p>
      </footer>
    </div>
  );
}
