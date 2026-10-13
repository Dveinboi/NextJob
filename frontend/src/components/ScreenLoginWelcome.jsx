import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Layers,
  Zap,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Briefcase,
  UserCheck,
  Mail,
  AlertCircle
} from 'lucide-react';
import onboard1 from '../assets/onboard1.png';

export default function ScreenLoginWelcome({ onNavigateNext, onLoginSuccess }) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, resendVerificationEmail } = useAuth();

  const [activeRole, setActiveRole] = useState('seeker'); // 'seeker' | 'recruiter'
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const normalizedRole = activeRole === 'recruiter' ? 'recruiter' : 'candidate';
      let res;
      if (authMode === 'signin') {
        res = await signInWithEmail(email, password, normalizedRole);
      } else {
        res = await signUpWithEmail(email, password, normalizedRole, name);
      }
      if (onLoginSuccess) onLoginSuccess(normalizedRole, res?.profile);
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleAuth = async () => {
    try {
      setGoogleLoading(true);
      setErrorMsg('');
      const normalizedRole = activeRole === 'recruiter' ? 'recruiter' : 'candidate';
      await signInWithGoogle(normalizedRole);
      // Do not call onLoginSuccess() here - signInWithGoogle redirects the browser directly to Google.
    } catch (err) {
      setErrorMsg(err.message || 'Google OAuth failed');
      setGoogleLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      setErrorMsg('Please enter your email above to receive the verification link.');
      return;
    }
    setResending(true);
    setResendSuccess('');
    setErrorMsg('');
    try {
      await resendVerificationEmail(email);
      setResendSuccess(`Verification link sent to ${email}! Please check your inbox and spam folder.`);
      setTimeout(() => setResendSuccess(''), 8000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to resend verification link. Note: Supabase rate-limits test emails to 3 per hour.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/70 via-slate-50 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col justify-between p-4 sm:p-6 lg:p-10">
      {/* Top Brand Nav */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between pb-6">
        <div className="flex items-center space-x-2.5">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-base shadow-md shadow-blue-500/25">
            <span>N</span>
          </div>
          <span className="font-black text-2xl tracking-tight text-blue-600 dark:text-blue-400">
            Naukri<span className="text-slate-900 dark:text-white">Pro</span>
          </span>
        </div>
      </header>

      {/* Main Split Content: Left Banner + Right Login Card (Screen 1) */}
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
        {/* Left Column: Illustration & Value Propositions */}
        <div className="lg:col-span-7 space-y-6 text-left">
          {/* Illustration Container */}
          <div className="w-full max-w-lg mx-auto lg:mx-0 relative flex justify-center items-center">
            <div className="absolute inset-0 bg-blue-400/10 rounded-full blur-3xl -z-10" />
            <picture className="w-full flex justify-center items-center">
              <source srcSet="/assets/onboard1.webp" type="image/webp" />
              <source srcSet={onboard1} type="image/png" />
              <img
                src={onboard1 || '/assets/onboard1.png'}
                alt="Your Next Opportunity Awaits"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/assets/onboard1.png';
                }}
                className="w-full max-h-[340px] sm:max-h-[380px] object-contain select-none pointer-events-none"
              />
            </picture>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Your Next <br className="hidden sm:inline" />
              Opportunity Awaits
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium max-w-lg leading-relaxed">
              Find the right job, build your career, and grow with top companies.
            </p>
          </div>

          {/* 3 Pill Highlights matching mockup */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2">
            <div className="inline-flex items-center space-x-2.5 px-3.5 py-2 rounded-xl bg-blue-100/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200/60 dark:border-blue-900/60 shadow-xs">
              <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Smart job matching</span>
            </div>

            <div className="inline-flex items-center space-x-2.5 px-3.5 py-2 rounded-xl bg-indigo-100/70 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200/60 dark:border-indigo-900/60 shadow-xs">
              <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Track your applications</span>
            </div>

            <div className="inline-flex items-center space-x-2.5 px-3.5 py-2 rounded-xl bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200/60 dark:border-emerald-900/60 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Get hired faster</span>
            </div>
          </div>
        </div>

        {/* Right Column: Clean White Card (Screen 1 Right Panel) */}
        <div className="lg:col-span-5 w-full">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-black/40 border border-slate-200 dark:border-slate-800">
            <div className="space-y-1 mb-6 text-left">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
                <span>Welcome Back</span>
                <span>👋</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {authMode === 'signin' ? 'Sign in to your NaukriPro account' : 'Create your verified NaukriPro profile'}
              </p>
            </div>

            {/* Role Toggle: Job Seeker | Recruiter */}
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl flex items-center mb-6">
              <button
                type="button"
                onClick={() => setActiveRole('seeker')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-2 ${
                  activeRole === 'seeker'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Job Seeker</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveRole('recruiter')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-2 ${
                  activeRole === 'recruiter'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Recruiter</span>
              </button>
            </div>

            {errorMsg && (
              <div className="p-3.5 mb-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-semibold space-y-2.5">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                {errorMsg.toLowerCase().includes('confirm') && (
                  <div className="pt-1">
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleResendVerification}
                      className="w-full py-2 px-3 rounded-xl bg-white dark:bg-slate-800 hover:bg-rose-100/60 dark:hover:bg-rose-900/40 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{resending ? 'Sending verification link...' : 'Resend Verification Link'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {resendSuccess && (
              <div className="p-3.5 mb-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center space-x-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>{resendSuccess}</span>
              </div>
            )}

            {/* Email / Password Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email or mobile number
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email or phone"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => alert('Password reset link sent to registered email.')}
                      className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                />
              </div>

              {/* Primary Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-wide shadow-md shadow-blue-500/30 transition-all flex items-center justify-center space-x-2"
              >
                <span>{loading ? 'Processing...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Divider OR */}
            <div className="flex items-center my-4">
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
              <span className="px-3 text-[11px] font-black text-slate-400 tracking-wider">OR</span>
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              disabled={googleLoading}
              onClick={handleGoogleAuth}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center space-x-3 transition-all shadow-xs disabled:opacity-60"
            >
              {googleLoading ? (
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>{googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
            </button>

            {/* Toggle sign in / sign up */}
            <div className="mt-5 text-center text-xs text-slate-500">
              {authMode === 'signin' ? (
                <span>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className="font-extrabold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Sign up
                  </button>
                </span>
              ) : (
                <span>
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className="font-extrabold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Sign in
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto text-center pt-6 text-[11px] text-slate-400 font-medium">
        © 2026 NaukriPro. Built with React, Express & Supabase.
      </footer>
    </div>
  );
}
