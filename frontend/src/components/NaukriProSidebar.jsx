import React from 'react';
import { useAuth } from '../context/AuthContext';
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
  LogOut,
  ArrowRightLeft
} from 'lucide-react';

export default function NaukriProSidebar({ activeTab, setActiveTab }) {
  const { role, switchRole, signOut, profile } = useAuth();

  const seekerNavItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'jobs', label: 'Explore Jobs', icon: Briefcase },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'recommended', label: 'Recommended Jobs', icon: Sparkles },
    { id: 'saved', label: 'Saved Jobs', icon: Bookmark },
  ];

  const recruiterNavItems = [
    { id: 'recruiter-dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'recruiter-candidates', label: 'Candidates', icon: Users },
    { id: 'recruiter-jobs', label: 'Jobs', icon: Briefcase },
    { id: 'recruiter-post', label: 'Post a Job', icon: Sparkles },
    { id: 'recruiter-profile', label: 'Company Profile', icon: Building2 },
  ];

  const navItems = role === 'recruiter' ? recruiterNavItems : seekerNavItems;

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 min-h-screen py-6 px-4">
      <div>
        {/* Brand Header */}
        <div className="flex items-center space-x-2.5 px-3 mb-8 cursor-pointer" onClick={() => setActiveTab(role === 'recruiter' ? 'recruiter-dashboard' : 'dashboard')}>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/25">
            <span>N</span>
          </div>
          <span className="font-extrabold text-xl tracking-tight text-blue-600 dark:text-blue-400">
            Naukri<span className="text-slate-900 dark:text-white">Pro</span>
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-extrabold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls: Role Switch & Sign Out */}
      <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-2">
        {/* Switch Mode Pill */}
        <button
          onClick={() => {
            const next = role === 'seeker' ? 'recruiter' : 'seeker';
            switchRole(next);
            setActiveTab(next === 'recruiter' ? 'recruiter-dashboard' : 'dashboard');
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 transition-colors"
        >
          <div className="flex items-center space-x-2">
            <ArrowRightLeft className="w-3.5 h-3.5 text-blue-500" />
            <span>Switch Portal</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 capitalize font-extrabold">
            {role === 'seeker' ? 'Recruiter' : 'Seeker'}
          </span>
        </button>

        <button
          onClick={signOut}
          className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors text-left"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
