import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  X,
  CheckCircle2,
  Briefcase,
  Users,
  MessageSquare,
  Clock,
  Calendar,
  Sparkles,
  Check,
  BellOff
} from 'lucide-react';

export default function ScreenNotificationsDrawer({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.getNotifications();
      if (res.success && res.data) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await api.markNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Slide-over Drawer Panel */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-black text-slate-900">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 font-extrabold">
                {unreadCount} new
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Mark all as read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 text-left">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 animate-pulse">
              Loading alerts...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <BellOff className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-700">No notifications yet</p>
              <p className="text-[11px] text-slate-400">
                You're all caught up! Updates regarding application reviews and interview invites will appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const isUnread = !item.is_read;
              const timeStr = item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent';
              const isJobMatch = item.type === 'job_match';
              const isNewApp = item.type === 'new_application' || item.type === 'applicant_applied';
              const isCandidateMatch = item.type === 'candidate_match';
              const isShortlisted = item.type === 'shortlisted' || (item.type === 'application_status' && item.title?.toLowerCase().includes('shortlist'));
              const isStatusUpdate = item.type === 'application_status';

              return (
                <div
                  key={item.id}
                  className={`p-4 flex items-start space-x-3.5 transition-colors cursor-pointer hover:bg-slate-50 ${
                    isUnread ? 'bg-blue-50/40' : ''
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                      isJobMatch
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        : isNewApp
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : isCandidateMatch
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : isShortlisted
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                        : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    {isJobMatch ? (
                      <Briefcase className="w-4 h-4" />
                    ) : isNewApp ? (
                      <Users className="w-4 h-4" />
                    ) : isCandidateMatch ? (
                      <Sparkles className="w-4 h-4" />
                    ) : isShortlisted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2">
                      <p className="text-xs font-bold text-slate-800 leading-snug">
                        {item.title}
                      </p>
                      {isJobMatch && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-extrabold uppercase tracking-wider">
                          Job Match
                        </span>
                      )}
                      {isNewApp && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold uppercase tracking-wider">
                          Applicant
                        </span>
                      )}
                      {isCandidateMatch && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-extrabold uppercase tracking-wider">
                          Candidate Match
                        </span>
                      )}
                      {isShortlisted && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-extrabold uppercase tracking-wider">
                          Shortlisted
                        </span>
                      )}
                    </div>
                    {item.message && (
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                    )}
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {timeStr}
                    </span>
                  </div>

                  {isUnread && (
                    <span className="w-2 h-2 rounded-full bg-blue-600 mt-1 flex-shrink-0" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 text-center">
          <span className="text-[10px] text-slate-400 font-semibold">
            All updates and email alerts are synchronized in real-time
          </span>
        </div>
      </div>
    </div>
  );
}
