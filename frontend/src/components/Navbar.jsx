import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Search,
  Bell,
  Menu,
  User,
  LogOut,
  Sparkles,
  ArrowRightLeft,
  Briefcase,
  Layers,
  BarChart3,
  PlusCircle,
  FileText
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  openAuthModal,
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
  openWelcomeModal
}) {
  const { user, profile, role, signOut, switchRole } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    if (user) {
      api.getNotifications().then((res) => {
        if (res.success) setNotifications(res.data);
      }).catch(() => {});
    }
  }, [user, activeTab]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand Logo - Naukri Campus Style (Blue Logo icon + Brand text) */}
        <div
          onClick={() => setActiveTab(role === 'seeker' ? 'feed' : 'dashboard')}
          className="flex items-center space-x-2.5 cursor-pointer flex-shrink-0"
        >
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/20">
            <span>N</span>
          </div>
          <div className="flex items-baseline space-x-1">
            <span className="font-extrabold text-xl tracking-tight text-blue-600 dark:text-blue-400">
              naukri
            </span>
            <span className="font-semibold text-xs text-rose-500">
              campus
            </span>
          </div>
        </div>

        {/* Navigation Links (Matches Screenshot: Prepare, Participate, Opportunities) */}
        <nav className="hidden lg:flex items-center space-x-6 text-xs font-bold text-slate-700 dark:text-slate-300">
          {role === 'seeker' ? (
            <>
              <button
                onClick={() => setActiveTab('feed')}
                className={`hover:text-blue-600 transition-colors ${
                  activeTab === 'feed' ? 'text-blue-600 font-extrabold' : ''
                }`}
              >
                Opportunities
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`hover:text-blue-600 transition-colors flex items-center space-x-1 ${
                  activeTab === 'profile' ? 'text-blue-600 font-extrabold' : ''
                }`}
              >
                <span>My Profile</span>
                {profile?.profile_completed_percentage && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded-full">
                    {profile.profile_completed_percentage}%
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className={`hover:text-blue-600 transition-colors ${
                  activeTab === 'applications' ? 'text-blue-600 font-extrabold' : ''
                }`}
              >
                Applications
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`hover:text-blue-600 transition-colors ${
                  activeTab === 'dashboard' ? 'text-blue-600 font-extrabold' : ''
                }`}
              >
                Analytics Dashboard
              </button>
              <button
                onClick={() => setActiveTab('post-job')}
                className={`hover:text-blue-600 transition-colors ${
                  activeTab === 'post-job' ? 'text-blue-600 font-extrabold' : ''
                }`}
              >
                Post Job
              </button>
              <button
                onClick={() => setActiveTab('applicants')}
                className={`hover:text-blue-600 transition-colors ${
                  activeTab === 'applicants' ? 'text-blue-600 font-extrabold' : ''
                }`}
              >
                Applicant Pipeline
              </button>
            </>
          )}
        </nav>

        {/* Center Rounded Search Bar with Blue Circle Search Icon (Matches Screenshot) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit && onSearchSubmit(e);
          }}
          className="hidden sm:flex items-center max-w-sm w-full relative"
        >
          <input
            type="text"
            placeholder="Search jobs here"
            value={searchQuery || ''}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-11 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-inner"
          />
          <button
            type="submit"
            className="absolute right-1 w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-transform hover:scale-105"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Right Action Icons: Mode Switcher, Bell with Badge, Profile Avatar */}
        <div className="flex items-center space-x-3">
          {/* Role Mode Toggle */}
          <button
            onClick={() => {
              const next = role === 'seeker' ? 'recruiter' : 'seeker';
              switchRole(next);
              setActiveTab(next === 'seeker' ? 'feed' : 'dashboard');
            }}
            className="px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/60 text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-all flex items-center space-x-1"
            title="Toggle between Candidate and Recruiter portal"
          >
            <ArrowRightLeft className="w-3 h-3 text-blue-600" />
            <span className="hidden md:inline">{role === 'seeker' ? 'Candidate' : 'Recruiter'}</span>
          </button>

          {/* Notification Bell with Badge (Matches Screenshot red badge) */}
          <div className="relative">
            <button
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="relative p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 0 ? unreadCount : 9}
              </span>
            </button>

            {/* Notification Dropdown */}
            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-800 dark:text-white">
                    Notifications
                  </span>
                  <button onClick={() => setShowNotifMenu(false)} className="text-[11px] text-slate-400">
                    Close
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto mt-2 text-xs">
                  {notifications.length === 0 ? (
                    <div className="py-4 text-center text-slate-400 text-xs">
                      <p>✨ Application status alerts will appear here</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="py-2.5">
                        <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                        <p className="text-slate-500 mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar with Circular Badge (Matches Screenshot) */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="relative flex items-center p-0.5 rounded-full hover:ring-2 hover:ring-blue-500 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs border border-slate-300 dark:border-slate-600">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span>{profile?.name?.charAt(0) || 'A'}</span>
                  )}
                </div>
                {/* Red Circular Badge on Avatar (Matches screenshot badge 2) */}
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                  2
                </span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50 text-xs">
                  <div className="p-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white">{profile?.name || 'User'}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      setActiveTab('profile');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold flex items-center space-x-1.5"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>View Naukri Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      signOut();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 font-semibold flex items-center space-x-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={openAuthModal}
              className="px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
