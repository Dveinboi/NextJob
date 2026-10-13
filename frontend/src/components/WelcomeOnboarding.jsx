import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Briefcase,
  User,
  Sparkles,
  Zap,
  ArrowRight,
  CheckCircle,
  FileText,
  UploadCloud,
  Check,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export default function WelcomeOnboarding({ onFinish }) {
  const {
    user,
    profile,
    setProfile,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    loginAsDemo,
    switchRole
  } = useAuth();

  // Wizard Step: 1 = Role Selection, 2 = Auth (if not logged in), 3 = Quick Profile Setup
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState(() => localStorage.getItem('active_role') || 'seeker');

  // Auth fields
  const [authMode, setAuthMode] = useState('signup'); // 'signup' | 'signin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Profile setup fields
  const [headline, setHeadline] = useState(profile?.headline || 'Senior Full Stack Software Engineer');
  const [experienceYears, setExperienceYears] = useState(profile?.experience_years || 3);
  const [companyName, setCompanyName] = useState(profile?.company_name || 'TechFlow Innovations');
  const [designation, setDesignation] = useState(profile?.designation || 'Head of Talent Acquisition');
  const [skills, setSkills] = useState(profile?.skills || ['React', 'Node.js', 'PostgreSQL', 'TypeScript']);
  const [skillInput, setSkillInput] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  // STEP 1: Select Role
  const handleSelectRole = (r) => {
    setSelectedRole(r);
    switchRole(r);
    localStorage.setItem('active_role', r);
    if (user) {
      setStep(3); // Already authenticated, proceed to profile setup
    } else {
      setStep(2); // Proceed to login/signup
    }
  };

  // STEP 2: Authenticate
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      if (authMode === 'signup') {
        await signUpWithEmail(email, password, selectedRole, name);
      } else {
        await signInWithEmail(email, password, selectedRole);
      }
      switchRole(selectedRole);
      localStorage.setItem('active_role', selectedRole);
      setStep(3); // Proceed to profile setup
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      await signInWithGoogle(selectedRole);
      switchRole(selectedRole);
      localStorage.setItem('active_role', selectedRole);
      setStep(3);
    } catch (err) {
      setAuthError(err.message || 'Google OAuth failed.');
    }
  };

  const handleInstantDemo = (r) => {
    setSelectedRole(r);
    switchRole(r);
    localStorage.setItem('active_role', r);
    loginAsDemo(r);
    setStep(3);
  };

  // STEP 3: Complete Profile
  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (s) => {
    setSkills(skills.filter((item) => item !== s));
  };

  const handleResumeChange = (e) => {
    const f = e.target.files[0];
    if (f) setResumeFile(f);
  };

  const handleFinishProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      let uploadedResumeUrl = profile?.resume_url;
      let uploadedResumeName = profile?.resume_name;

      // Upload resume if selected
      if (resumeFile) {
        setUploadingResume(true);
        const resUpload = await api.uploadResume(resumeFile);
        if (resUpload.success) {
          uploadedResumeUrl = resUpload.resume_url;
          uploadedResumeName = resUpload.resume_name;
        }
      }

      // Update profile
      const payload = selectedRole === 'seeker'
        ? {
            name: name || profile?.name || 'Alex Rivera',
            role: 'seeker',
            headline,
            experience_years: experienceYears,
            skills,
            target_roles: ['Full Stack Engineer', 'Frontend Developer'],
            resume_url: uploadedResumeUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            resume_name: uploadedResumeName || 'alex_rivera_resume.pdf',
          }
        : {
            name: name || profile?.name || 'Sarah Vance',
            role: 'recruiter',
            company_name: companyName,
            designation,
          };

      const res = await api.updateProfile(payload);
      if (res.success) {
        setProfile((prev) => ({ ...prev, ...payload }));
      }
      switchRole(selectedRole);
      localStorage.setItem('active_role', selectedRole);
      onFinish(selectedRole); // pass chosen role to onFinish!
    } catch (err) {
      console.error(err);
      onFinish(selectedRole);
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-10 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Wizard Step Indicator */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
              {step}
            </span>
            <span className="text-xs font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
              {step === 1
                ? 'Welcome & Role Selection'
                : step === 2
                ? 'Account Sign In'
                : 'Complete Your Profile'}
            </span>
          </div>

          <div className="flex space-x-1.5">
            <div className={`w-8 h-1.5 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
            <div className={`w-8 h-1.5 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
            <div className={`w-8 h-1.5 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* STEP 1: WELCOME & ROLE SELECTION */}
        {/* ========================================================================= */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-full">
                Welcome to NexJob
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Next-Gen Career & Recruitment Hub
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                A Naukri-inspired platform with AI job matching, 1-click applies using your stored resume, and live recruiter pipeline tracking.
              </p>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 text-center">
                Please select your account type to proceed:
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Option A: Job Seeker */}
                <div
                  onClick={() => handleSelectRole('seeker')}
                  className={`p-6 rounded-2xl border-2 transition-all cursor-pointer text-left group ${
                    selectedRole === 'seeker'
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <User className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    I am a Job Seeker
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Upload your resume once, discover jobs with calculated match scores, and apply with 1-click.
                  </p>
                  <div className="mt-4 flex items-center text-xs font-bold text-blue-600">
                    <span>Continue as Candidate</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </div>

                {/* Option B: Recruiter */}
                <div
                  onClick={() => handleSelectRole('recruiter')}
                  className={`p-6 rounded-2xl border-2 transition-all cursor-pointer text-left group ${
                    selectedRole === 'recruiter'
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-700 hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                    I am a Recruiter
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Post openings, track applicant graphs by role, review candidate resumes, and update statuses.
                  </p>
                  <div className="mt-4 flex items-center text-xs font-bold text-indigo-600">
                    <span>Continue as Recruiter</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: SIGN UP / SIGN IN (WITH GOOGLE OAUTH) */}
        {/* ========================================================================= */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {authMode === 'signup' ? 'Create Your Account' : 'Sign In to Your Account'}
              </h2>
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Account Type:</span>
                <span className="text-blue-600 dark:text-blue-400 uppercase">{selectedRole}</span>
              </div>
            </div>

            {/* Official Google OAuth Button */}
            <button
              onClick={handleGoogleAuth}
              type="button"
              className="w-full py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-xs font-bold text-slate-800 dark:text-white flex items-center justify-center space-x-3 shadow-sm transition-all"
            >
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
              <span>Continue with Google as {selectedRole === 'recruiter' ? 'Recruiter' : 'Candidate'}</span>
            </button>

            <div className="flex items-center my-3">
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800"></div>
              <span className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                or email
              </span>
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800"></div>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Alex Rivera"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {authError && <p className="text-xs font-bold text-rose-500">{authError}</p>}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold tracking-wide shadow-md shadow-blue-600/30 transition-all flex items-center justify-center space-x-2"
              >
                <span>{authLoading ? 'Verifying...' : authMode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs text-slate-500 hover:underline"
              >
                ← Change Role ({selectedRole})
              </button>

              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'signup' ? 'signin' : 'signup')}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                {authMode === 'signup' ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: FILL FORMS & COMPLETE PROFILE */}
        {/* ========================================================================= */}
        {step === 3 && (
          <form onSubmit={handleFinishProfile} className="space-y-5">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Complete Your Profile
              </h2>
              <p className="text-xs text-slate-500">
                {selectedRole === 'seeker'
                  ? 'Fill your details once so you never have to re-enter them during 1-click applies.'
                  : 'Set up your company recruiting profile to start posting and managing applicants.'}
              </p>
            </div>

            {selectedRole === 'seeker' ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Professional Headline
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    required
                    placeholder="e.g. Senior Full Stack Engineer | React & Node.js"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Skills Tags */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Core Technical Skills (Used for Match Score)
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 text-xs font-bold flex items-center space-x-1"
                      >
                        <span>{s}</span>
                        <button type="button" onClick={() => removeSkill(s)}>
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add skill (e.g. React, Docker)..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="px-4 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Resume Upload (PDF) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Upload Resume (PDF format)
                  </label>
                  <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-center cursor-pointer hover:border-blue-500 bg-slate-50/50 dark:bg-slate-800/40">
                    <UploadCloud className="w-8 h-8 text-blue-500 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {resumeFile ? resumeFile.name : 'Click to attach your resume PDF'}
                    </p>
                    <p className="text-[10px] text-slate-400">Stored in Supabase for 1-Click Fast Apply</p>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={handleResumeChange}
                      className="mt-2 text-xs text-slate-500"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                    placeholder="e.g. TechFlow Innovations"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Your Designation
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    required
                    placeholder="e.g. Head of Talent Acquisition"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={profileSaving}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold tracking-wide shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center space-x-2 mt-6"
            >
              <span>{profileSaving ? 'Saving Profile...' : 'Complete Profile & Enter Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
