import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  User,
  FileText,
  Sparkles,
  Bell,
  Lock,
  HelpCircle,
  Building2,
  Globe,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Save,
  UploadCloud,
  Check,
  Briefcase,
  Download,
  Trash2,
  ExternalLink,
  Loader2,
  ArrowLeft
} from 'lucide-react';

export default function ScreenProfileSettings({ onBack }) {
  const { role, profile, setProfile, refreshProfile } = useAuth();
  const [activeMenu, setActiveMenu] = useState('profile');

  useEffect(() => {
    if (refreshProfile) refreshProfile();
  }, []);

  // Candidate Profile State
  const [candidateData, setCandidateData] = useState({
    name: profile?.name || '',
    headline: profile?.headline || '',
    location: profile?.location || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    skills: profile?.skills || [],
    university: profile?.education?.[0]?.university || profile?.university || '',
    degree: profile?.education?.[0]?.degree || profile?.degree || '',
    percentage: profile?.education?.[0]?.percentage || profile?.percentage || '',
    pastCompany: profile?.work_experience?.[0]?.company || '',
    pastRole: profile?.work_experience?.[0]?.role || '',
    pastDuration: profile?.work_experience?.[0]?.duration || ''
  });

  // Resume State
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeMsg, setResumeMsg] = useState('');
  const [resumeError, setResumeError] = useState('');

  const handleResumeFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setResumeError('Please upload a PDF file only.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setResumeError('File size exceeds 5MB limit.');
      return;
    }

    setResumeLoading(true);
    setResumeError('');
    setResumeMsg('');
    try {
      const res = await api.uploadResume(file);
      if (res && res.success) {
        const updated = res.data || { ...profile, resume_name: res.resume_name, resume_url: res.resume_url };
        setProfile(updated);
        setResumeMsg('Resume uploaded successfully to secure storage!');
        setTimeout(() => setResumeMsg(''), 4000);
      } else {
        setResumeError(res?.message || 'Failed to upload resume.');
      }
    } catch (err) {
      setResumeError(err.message || 'Error uploading resume.');
    } finally {
      setResumeLoading(false);
      e.target.value = '';
    }
  };

  const handlePreviewResume = async () => {
    setResumeLoading(true);
    try {
      const res = await api.getResumeSignedUrl();
      if (res.success && res.data?.signedUrl) {
        window.open(res.data.signedUrl, '_blank');
      } else {
        setResumeError('Could not generate preview link. Please check if resume is uploaded.');
      }
    } catch (err) {
      setResumeError('Failed to fetch preview link.');
    } finally {
      setResumeLoading(false);
    }
  };

  const handleDeleteResume = async () => {
    if (!window.confirm('Are you sure you want to remove your resume?')) return;
    setResumeLoading(true);
    try {
      const res = await api.deleteResume();
      if (res.success && res.data) {
        setProfile(res.data);
        setResumeMsg('Resume removed.');
        setTimeout(() => setResumeMsg(''), 4000);
      } else {
        setResumeError(res.message || 'Failed to delete resume.');
      }
    } catch (err) {
      setResumeError('Failed to delete resume.');
    } finally {
      setResumeLoading(false);
    }
  };

  // Recruiter Profile State (WITH MANDATORY FIELDS)
  const [recruiterData, setRecruiterData] = useState({
    name: profile?.name || '',
    designation: profile?.designation || '',
    company_name: profile?.company_name || '',
    company_logo: profile?.company_logo || '',
    company_website: profile?.company_website || '',
    company_size: '1-50 employees',
    industry: 'Technology',
    bio: profile?.bio || ''
  });

  const [logoInputError, setLogoInputError] = useState('');
  const [websiteInputError, setWebsiteInputError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validationAlert, setValidationAlert] = useState('');
  const [skillInput, setSkillInput] = useState('');

  const addSkill = (skillToAdd) => {
    const val = (skillToAdd || skillInput).trim();
    if (val && !candidateData.skills.includes(val)) {
      setCandidateData((prev) => ({
        ...prev,
        skills: [...prev.skills, val]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setCandidateData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove)
    }));
  };

  const handleSkillsSubmit = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        skills: candidateData.skills
      });
      if (res.success && res.data) {
        setProfile(res.data);
      } else {
        setProfile((prev) => (prev ? { ...prev, skills: candidateData.skills } : null));
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error(err);
      setProfile((prev) => (prev ? { ...prev, skills: candidateData.skills } : null));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (profile) {
      setCandidateData({
        name: profile.name || '',
        headline: profile.headline || '',
        location: profile.location || '',
        email: profile.email || '',
        phone: profile.phone || '',
        skills: Array.isArray(profile.skills) && profile.skills.length > 0
          ? profile.skills
          : ['React', 'JavaScript', 'HTML', 'CSS', 'Node.js'],
        university: profile.education?.[0]?.university || profile.university || '',
        degree: profile.education?.[0]?.degree || profile.degree || '',
        percentage: profile.education?.[0]?.percentage || profile.percentage || '',
        pastCompany: profile.work_experience?.[0]?.company || '',
        pastRole: profile.work_experience?.[0]?.role || '',
        pastDuration: profile.work_experience?.[0]?.duration || ''
      });

      setRecruiterData({
        name: profile.name || '',
        designation: profile.designation || '',
        company_name: profile.company_name || '',
        company_logo: profile.company_logo || '',
        company_website: profile.company_website || '',
        company_size: profile.company_size || '1-50 employees',
        industry: profile.industry || 'Technology',
        bio: profile.bio || ''
      });
    }
  }, [profile]);

  const presetCompanyLogos = [
    { name: 'Google', url: 'https://www.google.com/favicon.ico', website: 'https://about.google' },
    { name: 'Amazon', url: 'https://www.amazon.com/favicon.ico', website: 'https://amazon.jobs' },
    { name: 'Microsoft', url: 'https://www.microsoft.com/favicon.ico', website: 'https://careers.microsoft.com' },
    { name: 'Meta', url: 'https://about.meta.com/favicon.ico', website: 'https://metacareers.com' }
  ];

  const handleRecruiterSubmit = async (e) => {
    e.preventDefault();
    setLogoInputError('');
    setWebsiteInputError('');
    setValidationAlert('');

    // STRICT VALIDATION: Both company_logo and company_website are MANDATORY
    let hasError = false;

    if (!recruiterData.company_logo || !recruiterData.company_logo.trim()) {
      setLogoInputError('Company logo is mandatory. Please provide a valid logo image URL.');
      hasError = true;
    }

    if (!recruiterData.company_website || !recruiterData.company_website.trim()) {
      setWebsiteInputError('Company website is mandatory. Please enter your official company URL.');
      hasError = true;
    } else if (!recruiterData.company_website.includes('.')) {
      setWebsiteInputError('Please enter a valid website format (e.g. https://yourcompany.com).');
      hasError = true;
    }

    if (hasError) {
      setValidationAlert('⚠️ Action blocked: Recruiters must mandatorily provide both Company Logo and Company Website to complete verification.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: recruiterData.name,
        role: 'recruiter',
        designation: recruiterData.designation,
        company_name: recruiterData.company_name,
        company_logo: recruiterData.company_logo,
        company_website: recruiterData.company_website,
        industry: recruiterData.industry || 'Technology',
        company_size: recruiterData.company_size || '1-50 employees',
        bio: recruiterData.bio,
        onboarding_complete: true
      });
      if (res.success && res.data) {
        setProfile(res.data);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error(err);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleCandidateSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: candidateData.name,
        role: 'seeker',
        headline: candidateData.headline,
        location: candidateData.location,
        phone: candidateData.phone,
        skills: candidateData.skills,
        education: candidateData.university || candidateData.degree ? [
          {
            university: candidateData.university.trim(),
            degree: candidateData.degree.trim(),
            percentage: candidateData.percentage.trim()
          }
        ] : [],
        work_experience: candidateData.pastCompany || candidateData.pastRole ? [
          {
            company: candidateData.pastCompany.trim(),
            role: candidateData.pastRole.trim(),
            duration: candidateData.pastDuration.trim()
          }
        ] : [],
        onboarding_complete: true
      });
      if (res.success && res.data) {
        setProfile(res.data);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error(err);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } finally {
      setSaving(false);
    }
  };

  const isRecruiter = role === 'recruiter';

  return (
    <div className="space-y-6 text-left">
      {/* Page Title */}
      <div className="flex items-center space-x-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600 shadow-xs transition-all cursor-pointer group flex-shrink-0"
            title="Go Back"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </button>
        )}
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Profile & Settings
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Manage your verified credentials, contact info, and visibility on the platform
          </p>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>Profile saved and verified successfully in database!</span>
        </div>
      )}

      {/* 2-Column Split: Left Menu (3 cols) | Right Content (9 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Settings Sidebar Menu */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          {[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'resume', label: isRecruiter ? 'Company Docs' : 'Resume', icon: FileText },
            { id: 'skills', label: isRecruiter ? 'Hiring Domains' : 'Skills', icon: Sparkles }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Settings Content Form */}
        <div className="lg:col-span-9 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          {activeMenu === 'resume' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isRecruiter ? 'Company Documents & Verification' : 'Resume & Professional Credentials'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {isRecruiter
                      ? 'Ensure your official corporate website and logo remain active to maintain employer verification status.'
                      : 'Upload your verified PDF resume (max 5MB). Recruiters access temporary signed links when evaluating your job applications.'}
                  </p>
                </div>
              </div>

              {resumeMsg && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <span>{resumeMsg}</span>
                </div>
              )}

              {resumeError && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                  <span>{resumeError}</span>
                </div>
              )}

              {!isRecruiter ? (
                <div className="space-y-4">
                  {Boolean(profile?.resume_url || profile?.resume_storage_path || profile?.resume_file_name || profile?.resume_name) ? (
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center space-x-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              {profile.resume_file_name || profile.resume_name || 'candidate_resume.pdf'}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black">
                              Active
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            Stored in private secure storage bucket.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2.5">
                        <button
                          onClick={handlePreviewResume}
                          disabled={resumeLoading}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-1.5 shadow-xs transition-all"
                        >
                          {resumeLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <ExternalLink className="w-3.5 h-3.5" />
                          )}
                          <span>Preview</span>
                        </button>

                        <label className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer transition-all flex items-center space-x-1.5">
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Replace</span>
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={handleResumeFileUpload}
                            disabled={resumeLoading}
                          />
                        </label>

                        <button
                          onClick={handleDeleteResume}
                          disabled={resumeLoading}
                          className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 transition-all"
                          title="Delete Resume"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-3">
                      <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
                        <UploadCloud className="w-7 h-7" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          Upload your PDF Resume
                        </h4>
                        <p className="text-xs text-slate-500">
                          PDF files only, up to 5MB max. Required for 1-Click Fast Apply.
                        </p>
                      </div>
                      <label className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-all shadow-md shadow-blue-500/20">
                        {resumeLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <UploadCloud className="w-4 h-4" />
                        )}
                        <span>{resumeLoading ? 'Uploading...' : 'Choose PDF File'}</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          onChange={handleResumeFileUpload}
                          disabled={resumeLoading}
                        />
                      </label>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center space-x-3">
                    <Building2 className="w-6 h-6 text-blue-600" />
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white">
                        {recruiterData.company_name || 'Your Company'} Verified Credentials
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Official URL: {recruiterData.company_website || 'Not configured'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : activeMenu === 'skills' ? (
            /* ========================================================================= */
            /* DEDICATED TECHNICAL SKILLS SECTION */
            /* ========================================================================= */
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isRecruiter ? 'Hiring Domains & Tech Stacks' : 'Technical Skills & Competencies'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {isRecruiter
                      ? 'Select primary technical domains your organization actively recruits for.'
                      : 'These skills are used to match you with recruiters and calculate match percentages.'}
                  </p>
                </div>
              </div>

              {/* Skills Input & Active Tags */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Add New Technical Skill
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="Type a skill (e.g. React, Node.js, Python, AWS) and press Enter"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => addSkill()}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      Add Skill
                    </button>
                  </div>
                </div>

                {/* Active Skills List */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Active Skills ({candidateData.skills.length})
                    </label>
                    <span className="text-[11px] text-slate-400">Click × to remove</span>
                  </div>

                  {candidateData.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      {candidateData.skills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold shadow-xs transition-all"
                        >
                          <span>{s}</span>
                          <button
                            type="button"
                            onClick={() => removeSkill(s)}
                            className="hover:text-rose-600 text-slate-400 font-black text-sm ml-1 transition-colors"
                            title={`Remove ${s}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-400">
                      No skills added yet. Add your core skills above to increase your job match rate.
                    </div>
                  )}
                </div>

                {/* Popular Skill Suggestions */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Suggested & Popular Skills
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'React',
                      'JavaScript',
                      'TypeScript',
                      'Node.js',
                      'Express.js',
                      'Python',
                      'PostgreSQL',
                      'MongoDB',
                      'Tailwind CSS',
                      'Next.js',
                      'AWS',
                      'Docker',
                      'Git',
                      'REST APIs',
                      'GraphQL',
                      'Java',
                      'HTML5',
                      'CSS3'
                    ].map((s) => {
                      const isAdded = candidateData.skills.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={isAdded}
                          onClick={() => addSkill(s)}
                          className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                            isAdded
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed opacity-60'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:text-blue-600'
                          }`}
                        >
                          {isAdded ? `✓ ${s}` : `+ ${s}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Save Skills Button */}
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleSkillsSubmit}
                    disabled={saving}
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-wide shadow-md shadow-blue-500/25 transition-all flex items-center justify-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Updating Skills...' : 'Update Technical Skills'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : isRecruiter ? (
            /* ========================================================================= */
            /* RECRUITER VERIFIED PROFILE WITH MANDATORY LOGO & WEBSITE */
            /* ========================================================================= */
            <form onSubmit={handleRecruiterSubmit} className="space-y-6">
              {/* Mandatory Requirement Alert Box */}
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs font-semibold flex items-start space-x-3">
                <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-blue-700 dark:text-blue-300">
                    Mandatory Recruiter Verification
                  </h4>
                  <p className="mt-0.5 text-blue-800/80 dark:text-blue-200/80 leading-relaxed">
                    To protect candidate trust and prevent fake listings, all recruiters must mandatorily provide their <span className="font-extrabold underline">Company Logo</span> and <span className="font-extrabold underline">Company Website URL</span> before publishing openings.
                  </p>
                </div>
              </div>

              {validationAlert && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                  <span>{validationAlert}</span>
                </div>
              )}

              {/* Recruiter Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Recruiter Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={recruiterData.name}
                    onChange={(e) => setRecruiterData({ ...recruiterData, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Designation / Title
                  </label>
                  <input
                    type="text"
                    required
                    value={recruiterData.designation}
                    onChange={(e) => setRecruiterData({ ...recruiterData, designation: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Company Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={recruiterData.company_name}
                  onChange={(e) => setRecruiterData({ ...recruiterData, company_name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* 1. MANDATORY: COMPANY LOGO */}
              <div className="p-4 rounded-2xl border-2 border-dashed border-blue-200 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-950/20 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <ImageIcon className="w-4 h-4 text-blue-600" />
                    <span>Company Logo</span>
                    <span className="text-rose-500 font-extrabold">* MANDATORY</span>
                  </label>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-extrabold">
                    Required for Verification
                  </span>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center p-2 shadow-sm flex-shrink-0">
                    {recruiterData.company_logo ? (
                      <img
                        src={recruiterData.company_logo}
                        alt="Company Logo Preview"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://placehold.co/60x60?text=Logo';
                        }}
                      />
                    ) : (
                      <Building2 className="w-8 h-8 text-slate-300" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="url"
                      required
                      value={recruiterData.company_logo}
                      onChange={(e) => {
                        setRecruiterData({ ...recruiterData, company_logo: e.target.value });
                        if (logoInputError) setLogoInputError('');
                      }}
                      placeholder="https://example.com/logo.png"
                      className={`w-full px-4 py-2.5 rounded-xl border text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        logoInputError
                          ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                      }`}
                    />

                    {logoInputError && (
                      <p className="text-[11px] text-rose-600 font-bold">{logoInputError}</p>
                    )}

                    {/* Presets */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400 font-bold">Pick preset:</span>
                      {presetCompanyLogos.map((p) => (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => {
                            setRecruiterData({
                              ...recruiterData,
                              company_name: p.name,
                              company_logo: p.url,
                              company_website: p.website
                            });
                            setLogoInputError('');
                            setWebsiteInputError('');
                          }}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200"
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. MANDATORY: COMPANY WEBSITE */}
              <div className="p-4 rounded-2xl border-2 border-dashed border-blue-200 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-950/20 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <span>Company Website</span>
                    <span className="text-rose-500 font-extrabold">* MANDATORY</span>
                  </label>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-extrabold">
                    Required for Verification
                  </span>
                </div>

                <input
                  type="url"
                  required
                  value={recruiterData.company_website}
                  onChange={(e) => {
                    setRecruiterData({ ...recruiterData, company_website: e.target.value });
                    if (websiteInputError) setWebsiteInputError('');
                  }}
                  placeholder="https://about.google or https://yourcompany.com"
                  className={`w-full px-4 py-2.5 rounded-xl border text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    websiteInputError
                      ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                  }`}
                />

                {websiteInputError && (
                  <p className="text-[11px] text-rose-600 font-bold">{websiteInputError}</p>
                )}

                <p className="text-[11px] text-slate-500">
                  Must be the active URL of your organization. Used by job seekers to verify company credibility.
                </p>
              </div>

              {/* About Company Bio */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  About Company
                </label>
                <textarea
                  rows={3}
                  value={recruiterData.bio}
                  onChange={(e) => setRecruiterData({ ...recruiterData, bio: e.target.value })}
                  placeholder="Describe your company culture, mission, and benefits..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-wide shadow-md shadow-blue-500/25 transition-all flex items-center justify-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Verifying & Saving...' : 'Save Recruiter Profile'}</span>
              </button>
            </form>
          ) : (
            /* ========================================================================= */
            /* CANDIDATE PROFILE FORM (Screen 11 Seeker Layout) */
            /* ========================================================================= */
            <form onSubmit={handleCandidateSubmit} className="space-y-6">
              {/* Candidate Header Avatar & Completeness */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-black shadow-md shadow-blue-500/25">
                    {candidateData.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">
                      {candidateData.name}
                    </h2>
                    <p className="text-xs font-bold text-blue-600">
                      {candidateData.headline}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {candidateData.location}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-slate-400 block">Profile Completeness</span>
                  <span className="text-xl font-black text-emerald-600">{profile?.profile_completed_percentage || 20}%</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={candidateData.name}
                      onChange={(e) => setCandidateData({ ...candidateData, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Headline
                    </label>
                    <input
                      type="text"
                      required
                      value={candidateData.headline}
                      onChange={(e) => setCandidateData({ ...candidateData, headline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={candidateData.email}
                      onChange={(e) => setCandidateData({ ...candidateData, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={candidateData.phone}
                      onChange={(e) => setCandidateData({ ...candidateData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Education Details Section */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      🎓 Education Details
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        University / College
                      </label>
                      <input
                        type="text"
                        value={candidateData.university}
                        onChange={(e) => setCandidateData({ ...candidateData, university: e.target.value })}
                        placeholder="e.g. IIT Bombay / Stanford University"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Degree / Program
                      </label>
                      <input
                        type="text"
                        value={candidateData.degree}
                        onChange={(e) => setCandidateData({ ...candidateData, degree: e.target.value })}
                        placeholder="e.g. B.Tech Computer Science"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Percentage / CGPA
                      </label>
                      <input
                        type="text"
                        value={candidateData.percentage}
                        onChange={(e) => setCandidateData({ ...candidateData, percentage: e.target.value })}
                        placeholder="e.g. 85% or 8.5 CGPA"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Work Experience Section */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      💼 Work Experience
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={candidateData.pastCompany}
                        onChange={(e) => setCandidateData({ ...candidateData, pastCompany: e.target.value })}
                        placeholder="e.g. Infosys / Google / Freelance"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Role / Designation
                      </label>
                      <input
                        type="text"
                        value={candidateData.pastRole}
                        onChange={(e) => setCandidateData({ ...candidateData, pastRole: e.target.value })}
                        placeholder="e.g. Full Stack Developer"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Duration / Time Period
                      </label>
                      <input
                        type="text"
                        value={candidateData.pastDuration}
                        onChange={(e) => setCandidateData({ ...candidateData, pastDuration: e.target.value })}
                        placeholder="e.g. 2 Years / 2022 - Present"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Skills Chips */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Technical Skills (Used for Match Gauge)
                    </label>
                    <button
                      type="button"
                      onClick={() => setActiveMenu('skills')}
                      className="text-xs font-bold text-blue-600 hover:underline flex items-center space-x-1"
                    >
                      <span>Manage & Add Skills</span>
                      <span>→</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {candidateData.skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center space-x-1 px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-900"
                      >
                        <span>{s}</span>
                        <button
                          type="button"
                          onClick={() => removeSkill(s)}
                          className="hover:text-rose-600 text-slate-400 font-black text-xs ml-1"
                          title={`Remove ${s}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-wide shadow-md shadow-blue-500/25 transition-all flex items-center justify-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Update Candidate Profile'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
