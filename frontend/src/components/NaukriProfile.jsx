import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Sparkles,
  User,
  Briefcase,
  DollarSign,
  MapPin,
  Phone,
  Plus,
  X,
  ExternalLink,
  Save,
  Check
} from 'lucide-react';

export default function NaukriProfile() {
  const { profile, setProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    headline: profile?.headline || '',
    phone: profile?.phone || '',
    location: profile?.location || '',
    experience_years: profile?.experience_years || 0,
    current_company: profile?.current_company || '',
    expected_salary: profile?.expected_salary || 0,
    bio: profile?.bio || '',
    skills: profile?.skills || [],
    target_roles: profile?.target_roles || [],
  });

  const [skillInput, setSkillInput] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        headline: profile.headline || '',
        phone: profile.phone || '',
        location: profile.location || '',
        experience_years: profile.experience_years || 0,
        current_company: profile.current_company || '',
        expected_salary: profile.expected_salary || 0,
        bio: profile.bio || '',
        skills: profile.skills || [],
        target_roles: profile.target_roles || [],
      });
    }
  }, [profile]);

  // Handle Resume Upload to Supabase Storage
  const handleResumeFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.pdf')) {
      alert('Please upload a PDF format resume.');
      return;
    }

    setUploadingResume(true);
    try {
      const res = await api.uploadResume(file);
      if (res.success) {
        setProfile((prev) => ({
          ...prev,
          resume_url: res.resume_url,
          resume_name: res.resume_name,
        }));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to upload resume. Please retry.');
    } finally {
      setUploadingResume(false);
    }
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setFormData({ ...formData, skills: formData.skills.filter((s) => s !== skill) });
  };

  const addRole = (e) => {
    e.preventDefault();
    if (roleInput.trim() && !formData.target_roles.includes(roleInput.trim())) {
      setFormData({ ...formData, target_roles: [...formData.target_roles, roleInput.trim()] });
      setRoleInput('');
    }
  };

  const removeRole = (role) => {
    setFormData({ ...formData, target_roles: formData.target_roles.filter((r) => r !== role) });
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setSaveSuccess(false);
    try {
      const res = await api.updateProfile(formData);
      if (res.success) {
        setProfile((prev) => ({ ...prev, ...formData, ...res.data }));
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingProfile(false);
    }
  };

  const completionScore = profile?.profile_completed_percentage || 75;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Top Banner: Profile Completeness Meter (Naukri style) */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 mb-8 border border-indigo-100 dark:border-indigo-950/60 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
              {formData.name?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formData.name || 'Candidate Profile'}
                </h2>
                <span className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full">
                  Naukri Verified
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                {formData.headline || 'Add your professional headline below'}
              </p>
            </div>
          </div>

          {/* Completeness Ring/Bar */}
          <div className="bg-slate-100/80 dark:bg-slate-800/80 p-4 rounded-2xl flex items-center space-x-4 border border-slate-200/60 dark:border-slate-700/60">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Profile Completeness
                </span>
                <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                  {completionScore}%
                </span>
              </div>
              <div className="w-48 sm:w-56 h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${completionScore}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                {completionScore >= 90
                  ? '✨ Profile optimized for 1-click applies!'
                  : 'Add resume and skills to reach 100%'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmitProfile} className="space-y-8">
        {/* Section 1: Attached Resume Management (Supabase Storage) */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2.5">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Stored Resume / CV
              </h3>
            </div>
            <span className="text-xs text-slate-400">Saved for 1-Click Fast Apply</span>
          </div>

          {profile?.resume_url ? (
            <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                  PDF
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {profile.resume_name || 'Resume.pdf'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Stored securely in Supabase Cloud Storage
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-600 flex items-center space-x-1"
                >
                  <span>Preview Resume</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all">
                  <span>{uploadingResume ? 'Uploading...' : 'Replace PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleResumeFile}
                    className="hidden"
                    disabled={uploadingResume}
                  />
                </label>
              </div>
            </div>
          ) : (
            <label className="border-2 border-dashed border-indigo-200 dark:border-slate-700 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 transition-colors bg-indigo-50/20 dark:bg-slate-900/40">
              <UploadCloud className="w-10 h-10 text-indigo-500 mb-2" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {uploadingResume ? 'Uploading to Supabase Storage...' : 'Upload your Resume PDF'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Upload once, apply anywhere with 1-click (Max 10MB)
              </p>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeFile}
                className="hidden"
                disabled={uploadingResume}
              />
            </label>
          )}
        </div>

        {/* Section 2: Core Details & Employment */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center space-x-2.5 mb-2">
            <User className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Personal & Professional Summary
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Alex Rivera"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Professional Headline
              </label>
              <input
                type="text"
                value={formData.headline}
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Senior Full Stack Engineer | React, Node.js, Cloud"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Total Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                value={formData.experience_years}
                onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Current / Last Company
              </label>
              <input
                type="text"
                value={formData.current_company}
                onChange={(e) => setFormData({ ...formData, current_company: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Google, HyperScale, Freelance"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Expected Salary ($ / Year)
              </label>
              <input
                type="number"
                value={formData.expected_salary}
                onChange={(e) => setFormData({ ...formData, expected_salary: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. 110000"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Preferred Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Remote / New York"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Professional Bio & Highlights
            </label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Highlight your primary achievements, technologies, and career aspirations..."
            />
          </div>
        </div>

        {/* Section 3: Skills Cloud */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Skills Cloud & Tech Stack
            </h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Used directly by our matching engine to calculate your Job Fit Percentage.
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {formData.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold flex items-center space-x-1.5"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="hover:text-rose-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="Type a skill (e.g. Next.js, Docker, Python)..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={addSkill}
              className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold"
            >
              Add
            </button>
          </div>
        </div>

        {/* Section 4: Target Roles */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Target Roles for Recommendations
            </h3>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {formData.target_roles.map((r) => (
              <span
                key={r}
                className="px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border border-violet-200 dark:border-violet-800 text-xs font-bold flex items-center space-x-1.5"
              >
                <span>{r}</span>
                <button
                  type="button"
                  onClick={() => removeRole(r)}
                  className="hover:text-rose-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="Add target role (e.g. Full Stack Developer)..."
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={addRole}
              className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold"
            >
              Add
            </button>
          </div>
        </div>

        {/* Floating Save Button Bar */}
        <div className="sticky bottom-6 flex items-center justify-between p-4 glass-card rounded-2xl shadow-2xl border border-indigo-200 dark:border-slate-700">
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-white">
              Keep your profile up to date
            </p>
            <p className="text-[11px] text-slate-400">
              Changes update your 1-click apply credentials immediately.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                <Check className="w-4 h-4" />
                <span>Saved successfully!</span>
              </span>
            )}
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold tracking-wide shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? 'Saving...' : 'Save Naukri Profile'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
