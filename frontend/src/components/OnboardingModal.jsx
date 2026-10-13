import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Sparkles, Check, Plus, X, ArrowRight } from 'lucide-react';

const SUGGESTED_ROLES = [
  'Frontend Developer',
  'Backend Engineer',
  'Full Stack Engineer',
  'AI / ML Engineer',
  'DevOps & Cloud Architect',
  'Mobile App Developer (React Native / iOS)',
  'UI/UX Product Designer',
  'Data Scientist & Analyst',
  'Cybersecurity Specialist',
  'QA & Test Automation',
];

const SUGGESTED_SKILLS = [
  'React', 'Node.js', 'Express', 'TypeScript', 'JavaScript', 'Python',
  'Tailwind CSS', 'PostgreSQL', 'Supabase', 'MongoDB', 'Docker', 'AWS',
  'GraphQL', 'Next.js', 'FastAPI', 'Figma', 'Git', 'Redis'
];

export default function OnboardingModal({ isOpen, onClose }) {
  const { profile, setProfile } = useAuth();
  const [selectedRoles, setSelectedRoles] = useState(profile?.target_roles || []);
  const [selectedSkills, setSelectedSkills] = useState(profile?.skills || []);
  const [customSkill, setCustomSkill] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const toggleRole = (role) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = (e) => {
    e.preventDefault();
    if (customSkill.trim() && !selectedSkills.includes(customSkill.trim())) {
      setSelectedSkills([...selectedSkills, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    try {
      const res = await api.updateProfile({
        target_roles: selectedRoles,
        skills: selectedSkills,
      });
      if (res.success) {
        setProfile((prev) => ({
          ...prev,
          target_roles: selectedRoles,
          skills: selectedSkills,
        }));
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
      <div className="glass-card w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Personalize Your Career Feed
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select your target roles and skills so our smart matching engine can highlight your best fits.
            </p>
          </div>
        </div>

        {/* 1. Target Roles Selection */}
        <div className="mt-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            1. Which roles are you actively interested in?
          </label>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_ROLES.map((role) => {
              const isSelected = selectedRoles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => toggleRole(role)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>{role}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Primary Skills Cloud */}
        <div className="mt-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            2. Your Core Skills & Tech Stack
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {SUGGESTED_SKILLS.map((skill) => {
              const isSelected = selectedSkills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center space-x-1 ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3" />}
                  <span>{skill}</span>
                </button>
              );
            })}
          </div>

          {/* Add custom skill input */}
          <form onSubmit={addCustomSkill} className="flex gap-2">
            <input
              type="text"
              placeholder="Add other skill (e.g. Kubernetes, Swift, Go)..."
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold flex items-center space-x-1 hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Selected: <span className="font-bold text-indigo-600">{selectedRoles.length} roles</span>,{' '}
            <span className="font-bold text-emerald-600">{selectedSkills.length} skills</span>
          </p>
          <button
            onClick={handleSavePreferences}
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-bold tracking-wide shadow-lg shadow-indigo-600/25 transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            <span>{saving ? 'Saving...' : 'Apply & Explore Jobs'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
