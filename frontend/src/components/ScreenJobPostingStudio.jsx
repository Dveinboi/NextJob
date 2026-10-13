import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Briefcase,
  Building2,
  DollarSign,
  MapPin,
  Calendar,
  Sparkles,
  Plus,
  X,
  CheckCircle,
  Eye,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';

export default function ScreenJobPostingStudio({ onSuccess, onBack }) {
  const { profile } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    company: profile?.company_name || '',
    company_logo: profile?.company_logo || '',
    job_type: 'Full-time',
    location: '',
    experience_level: '0-2 Years',
    salary_min: 0,
    salary_max: 0,
    salary_text: '',
    description: '',
    required_skills: []
  });

  const [skillInput, setSkillInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !formData.required_skills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        required_skills: [...formData.required_skills, skillInput.trim()]
      });
      setSkillInput('');
    }
  };

  const removeSkill = (s) => {
    setFormData({
      ...formData,
      required_skills: formData.required_skills.filter((item) => item !== s)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.createJob({
        title: formData.title,
        company: formData.company || profile?.company_name || 'BrokeNoMore',
        company_logo: formData.company_logo || profile?.company_logo,
        company_website: formData.company_website || profile?.company_website || 'https://broke-no-more.com',
        job_type: formData.job_type,
        location: formData.location || 'Remote',
        experience_level: formData.experience_level,
        salary_min: formData.salary_min,
        salary_max: formData.salary_max,
        description: formData.description,
        required_skills: formData.required_skills,
        vacancies: 2,
        category: 'Software Engineering'
      });
      if (res.success) {
        setSuccessMsg(true);
        setTimeout(() => {
          setSuccessMsg(false);
          if (onSuccess) onSuccess();
        }, 1500);
      } else {
        setErrorMsg(res.message || 'Failed to publish opening. Please ensure company details are verified.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to publish opening. Check network connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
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
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Job Posting Studio
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Create and publish high-visibility openings directly to qualified candidate feeds
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>Opening published successfully! Candidate applications are now open.</span>
        </div>
      )}

      {/* 2-Column Split: Left (Form) | Right (Live Preview) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">
            Create New Job
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Job Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Job Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Software Developer Intern"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Job Type & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Job Type
                </label>
                <select
                  value={formData.job_type}
                  onChange={(e) => setFormData({ ...formData, job_type: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="Internship">Internship</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Bengaluru, India"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Experience Level & Salary Range */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Experience Level
                </label>
                <select
                  value={formData.experience_level}
                  onChange={(e) => setFormData({ ...formData, experience_level: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="0-1 Years">0-1 Years</option>
                  <option value="1-3 Years">1-3 Years</option>
                  <option value="3-5 Years">3-5 Years</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Salary Range
                </label>
                <input
                  type="text"
                  value={formData.salary_text}
                  onChange={(e) => setFormData({ ...formData, salary_text: e.target.value })}
                  placeholder="e.g. ₹40,000 - 60,000 / month"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Required Skills */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Required Skills
              </label>

              <div className="flex flex-wrap gap-1.5 mb-2">
                {formData.required_skills.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center space-x-1"
                  >
                    <span>{s}</span>
                    <button type="button" onClick={() => removeSkill(s)}>
                      <X className="w-3 h-3 hover:text-rose-500" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="+ Add skill (e.g. TypeScript, GraphQL)..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white dark:bg-slate-700 text-xs font-bold hover:bg-slate-900"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Job Description
              </label>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe role, responsibilities, and requirements..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Publish Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-wide shadow-md shadow-blue-500/25 transition-all flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{submitting ? 'Publishing Opening...' : 'Publish Job'}</span>
            </button>
          </form>
        </div>

        {/* Right Live Preview Card (5 cols) */}
        <div className="lg:col-span-5 space-y-3 sticky top-24">
          <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-slate-500">
            <Eye className="w-4 h-4 text-blue-600" />
            <span>Live Candidate Preview</span>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 border-dashed border-blue-300 dark:border-blue-900/60 shadow-lg space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start space-x-3.5">
                <img
                  src={formData.company_logo}
                  alt={formData.company}
                  className="w-12 h-12 rounded-2xl p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 object-contain shadow-xs flex-shrink-0"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://placehold.co/48x48?text=Logo';
                  }}
                />
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {formData.title || 'Untitled Opening'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {formData.company} • {formData.location} • {formData.experience_level}
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black border border-emerald-200">
                Live Preview
              </span>
            </div>

            {/* Skills Pills */}
            <div className="flex flex-wrap gap-1.5">
              {formData.required_skills.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold"
                >
                  {s}
                </span>
              ))}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
              {formData.description}
            </p>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-extrabold text-blue-600 dark:text-blue-400">
                {formData.salary_text}
              </span>
              <button
                type="button"
                className="px-4 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
