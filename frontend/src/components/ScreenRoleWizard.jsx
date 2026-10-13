import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Code,
  Layers,
  Cpu,
  Server,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Building2,
  Globe,
  Image as ImageIcon,
  Check,
  AlertCircle,
  FileText,
  UploadCloud,
  User
} from 'lucide-react';
import onboard2 from '../assets/onboard2.png';

export default function ScreenRoleWizard({ onFinish, onBack }) {
  const { role, profile, setProfile } = useAuth();

  const activeRole = localStorage.getItem('active_role') || role;
  // Wizard active role: defaults to auth role, but allows user to explicitly toggle
  const [wizardRole, setWizardRole] = useState(activeRole === 'recruiter' ? 'recruiter' : 'candidate');

  // Synchronize wizardRole dynamically whenever auth role changes
  useEffect(() => {
    const current = localStorage.getItem('active_role') || role;
    if (current === 'recruiter') {
      setWizardRole('recruiter');
    } else {
      setWizardRole('candidate');
    }
  }, [role]);

  // Complete Job Seeker Profile Form State
  const [seekerName, setSeekerName] = useState(profile?.name || '');
  const [headline, setHeadline] = useState(profile?.headline || '');
  const [experienceLevel, setExperienceLevel] = useState(profile?.experience_level || 'Fresher (0-1 yrs)');
  const [experienceYears, setExperienceYears] = useState(profile?.experience_years || 0);
  const [location, setLocation] = useState(profile?.location || '');
  const [expectedSalary, setExpectedSalary] = useState(profile?.expected_salary || '');
  const [skills, setSkills] = useState(
    Array.isArray(profile?.skills) && profile.skills.length > 0
      ? profile.skills
      : ['React', 'JavaScript', 'HTML', 'CSS', 'Node.js']
  );
  const [skillInput, setSkillInput] = useState('');
  const [selectedDomains, setSelectedDomains] = useState(['frontend', 'fullstack']);

  // Education State (University, Degree, Percentage)
  const [university, setUniversity] = useState(profile?.education?.[0]?.university || profile?.university || '');
  const [degree, setDegree] = useState(profile?.education?.[0]?.degree || profile?.degree || '');
  const [percentage, setPercentage] = useState(profile?.education?.[0]?.percentage || profile?.percentage || '');

  // Work Experience State (Company, Role, Duration)
  const [pastCompany, setPastCompany] = useState(profile?.work_experience?.[0]?.company || '');
  const [pastRole, setPastRole] = useState(profile?.work_experience?.[0]?.role || '');
  const [pastDuration, setPastDuration] = useState(profile?.work_experience?.[0]?.duration || '');

  // Resume state in onboarding
  const [resumeName, setResumeName] = useState(profile?.resume_file_name || profile?.resume_name || '');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeSuccess, setResumeSuccess] = useState(Boolean(profile?.resume_storage_path || profile?.resume_url));

  // Recruiter Mandatory Profile Form State
  const [recruiterName, setRecruiterName] = useState(profile?.name || '');
  const [companyName, setCompanyName] = useState(profile?.company_name || '');
  const [designation, setDesignation] = useState(profile?.designation || '');
  const [companyLogo, setCompanyLogo] = useState(profile?.company_logo || '');
  const [companyWebsite, setCompanyWebsite] = useState(profile?.company_website || '');
  const [industry, setIndustry] = useState('Technology');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setErrorMsg('Please upload a PDF file only (.pdf).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Resume file size must be under 5MB.');
      return;
    }

    setUploadingResume(true);
    setErrorMsg('');
    try {
      const res = await api.uploadResume(file);
      if (res && res.success) {
        const updatedProf = res.data || {
          ...profile,
          resume_file_name: file.name,
          resume_name: file.name,
          resume_url: res.resume_url,
        };
        setProfile(updatedProf);
        setResumeName(file.name);
        setResumeSuccess(true);
        setErrorMsg('');
      } else {
        setErrorMsg(res?.message || 'Failed to upload resume.');
      }
    } catch (err) {
      console.error('Resume upload error:', err);
      setErrorMsg(err.message || 'Failed to upload resume to storage.');
    } finally {
      setUploadingResume(false);
      if (e.target) e.target.value = '';
    }
  };

  const domainCards = [
    {
      id: 'frontend',
      title: 'Frontend Development',
      desc: 'Build beautiful user interfaces and modern web apps.',
      icon: Code,
      color: 'blue',
      badgeBg: 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
      activeBorder: 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
    },
    {
      id: 'fullstack',
      title: 'Full Stack Development',
      desc: 'Work across frontend and backend technologies.',
      icon: Layers,
      color: 'purple',
      badgeBg: 'bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400',
      activeBorder: 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/30'
    },
    {
      id: 'aiml',
      title: 'AI / ML',
      desc: 'Build intelligent systems and solve real-world problems.',
      icon: Cpu,
      color: 'emerald',
      badgeBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
      activeBorder: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
    },
    {
      id: 'devops',
      title: 'DevOps',
      desc: 'Manage infrastructure and cloud technologies.',
      icon: Server,
      color: 'orange',
      badgeBg: 'bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400',
      activeBorder: 'border-orange-500 bg-orange-50/50 dark:bg-orange-950/30'
    }
  ];

  const toggleDomain = (id) => {
    setSelectedDomains((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const presetLogos = [
    { name: 'Google', url: 'https://www.google.com/favicon.ico' },
    { name: 'Amazon', url: 'https://www.amazon.com/favicon.ico' },
    { name: 'Microsoft', url: 'https://www.microsoft.com/favicon.ico' },
    { name: 'Meta', url: 'https://about.meta.com/favicon.ico' }
  ];

  const handleContinue = async () => {
    setErrorMsg('');
    if (wizardRole === 'recruiter') {
      if (!recruiterName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!companyName.trim()) {
        setErrorMsg('⚠️ Mandatory: Company Name is required.');
        return;
      }
      if (!companyLogo.trim()) {
        setErrorMsg('⚠️ Mandatory: Company Logo is required to verify your recruiter profile.');
        return;
      }
      if (!companyWebsite.trim() || !companyWebsite.includes('.')) {
        setErrorMsg('⚠️ Mandatory: A valid Company Website URL (e.g. https://company.com) is required.');
        return;
      }
    } else {
      if (!seekerName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!headline.trim()) {
        setErrorMsg('Please enter your professional headline.');
        return;
      }
    }

    setSaving(true);
    try {
      if (wizardRole === 'recruiter') {
        const res = await api.updateProfile({
          role: 'recruiter',
          name: recruiterName,
          company_name: companyName,
          designation,
          company_logo: companyLogo,
          company_website: companyWebsite,
          industry,
          bio: `Verified hiring partner representing ${companyName} (${industry}).`,
          onboarding_complete: true
        });
        if (res.success && res.data) setProfile(res.data);
      } else {
        const domainLabels = selectedDomains.map(
          (d) => domainCards.find((c) => c.id === d)?.title || d
        );
        const res = await api.updateProfile({
          role: 'seeker',
          name: seekerName,
          headline,
          experience_level: experienceLevel,
          experience_years: Number(experienceYears) || 0,
          location,
          expected_salary: Number(expectedSalary) || 0,
          target_roles: domainLabels,
          domain_interests: selectedDomains,
          skills,
          education: university || degree ? [
            {
              university: university.trim(),
              degree: degree.trim(),
              percentage: percentage.trim()
            }
          ] : [],
          work_experience: pastCompany || pastRole ? [
            {
              company: pastCompany.trim(),
              role: pastRole.trim(),
              duration: pastDuration.trim()
            }
          ] : [],
          onboarding_complete: true
        });
        if (res.success && res.data) setProfile(res.data);
      }
      onFinish();
    } catch (err) {
      console.error(err);
      onFinish();
    } finally {
      setSaving(false);
    }
  };

  const handleBackAction = () => {
    if (onBack) {
      onBack();
    } else {
      window.history.back();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-10">
      {/* Top Header with Logo */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between pb-6 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center space-x-3.5">
          <button
            type="button"
            onClick={handleBackAction}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shadow-xs cursor-pointer group"
            title="Go back"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back</span>
          </button>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/25">
              <span>N</span>
            </div>
            <span className="font-black text-2xl tracking-tight text-blue-600 dark:text-blue-400">
              Naukri<span className="text-slate-900 dark:text-white">Pro</span>
            </span>
          </div>
        </div>

        {/* Stepper (1) Welcome --- (2) Your Interests --- (3) Complete */}
        <div className="flex items-center space-x-3 text-xs font-bold text-slate-500">
          <div className="flex items-center space-x-1.5 text-blue-600 dark:text-blue-400">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black">
              1
            </span>
            <span>Welcome</span>
          </div>
          <div className="w-8 sm:w-12 h-0.5 bg-blue-600"></div>

          <div className="flex items-center space-x-1.5 text-blue-600 dark:text-blue-400">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black">
              2
            </span>
            <span className="font-extrabold">{wizardRole === 'recruiter' ? 'Company Details' : 'Complete Profile'}</span>
          </div>
          <div className="w-8 sm:w-12 h-0.5 bg-slate-200 dark:bg-slate-700"></div>

          <div className="flex items-center space-x-1.5 text-slate-400">
            <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[10px] font-black">
              3
            </span>
            <span>Dashboard</span>
          </div>
        </div>
      </header>

      {/* Screen 2 Content */}
      <div className="max-w-6xl w-full mx-auto my-auto py-8">

        {errorMsg && (
          <div className="p-3.5 mb-6 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 text-xs font-bold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {wizardRole !== 'recruiter' ? (
          /* COMPLETE JOB SEEKER PROFILE FORM */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Comprehensive Profile Form */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-1 text-left">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Complete Your Job Seeker Profile 👋
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                  Fill in your details below so hiring teams can match and review your applications.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-4 text-left">
                {/* Full Name & Headline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={seekerName}
                      onChange={(e) => setSeekerName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Professional Headline <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="e.g. Full Stack Developer | React & Node.js"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Experience Level & Years */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Experience Level
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Fresher (0-1 yrs)">Fresher (0-1 yrs)</option>
                      <option value="Junior (1-3 yrs)">Junior (1-3 yrs)</option>
                      <option value="Mid-Level (3-5 yrs)">Mid-Level (3-5 yrs)</option>
                      <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="e.g. 2"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Location & Expected Salary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Current / Preferred Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Bangalore, India / Remote"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Expected Annual CTC (₹)
                    </label>
                    <input
                      type="number"
                      value={expectedSalary}
                      onChange={(e) => setExpectedSalary(e.target.value)}
                      placeholder="e.g. 1200000"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Education Details Section */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      🎓 Education Details
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        University / College
                      </label>
                      <input
                        type="text"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="e.g. IIT Bombay / University of Delhi"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Degree / Program
                      </label>
                      <input
                        type="text"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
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
                        value={percentage}
                        onChange={(e) => setPercentage(e.target.value)}
                        placeholder="e.g. 85% or 8.5 CGPA"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Work Experience Section */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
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
                        value={pastCompany}
                        onChange={(e) => setPastCompany(e.target.value)}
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
                        value={pastRole}
                        onChange={(e) => setPastRole(e.target.value)}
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
                        value={pastDuration}
                        onChange={(e) => setPastDuration(e.target.value)}
                        placeholder="e.g. 2 Years / 2022 - Present"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Technical Skills */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Key Technical Skills
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="Type skill & press Enter (e.g. React, Python)"
                      className="flex-1 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addSkill(e);
                      }}
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-xs font-bold"
                      >
                        <span>{s}</span>
                        <button
                          type="button"
                          onClick={() => removeSkill(s)}
                          className="hover:text-rose-600 font-black text-sm ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Resume Upload */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Resume PDF (Enables 1-Click Fast Apply)
                  </label>
                  <div className="flex items-center space-x-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-800 dark:text-white">
                        {resumeName ? resumeName : 'No resume uploaded yet'}
                      </p>
                      <p className="text-[11px] text-slate-400">PDF format only, maximum 5MB</p>
                    </div>
                    <label className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-all flex-shrink-0">
                      {uploadingResume ? 'Uploading...' : resumeSuccess ? 'Replace PDF' : 'Upload PDF'}
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={handleResumeUpload}
                        disabled={uploadingResume}
                      />
                    </label>
                  </div>
                </div>

                {/* Primary Domain Interests */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Primary Domain Interests
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {domainCards.map((card) => {
                      const isSelected = selectedDomains.includes(card.id);
                      const Icon = card.icon;
                      return (
                        <div
                          key={card.id}
                          onClick={() => toggleDomain(card.id)}
                          className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer bg-white dark:bg-slate-900 flex items-center space-x-3 ${
                            isSelected ? card.activeBorder : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.badgeBg}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 text-left">
                            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">{card.title}</h4>
                            <p className="text-[11px] text-slate-400 line-clamp-1">{card.desc}</p>
                          </div>
                          {isSelected && (
                            <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Complete Profile Button */}
              <div className="pt-2 flex items-center space-x-3 text-left">
                <button
                  type="button"
                  onClick={handleBackAction}
                  className="px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-all flex items-center space-x-1.5 shadow-2xs cursor-pointer group"
                  title="Go back"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={saving}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs tracking-wide shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center space-x-2"
                >
                  <span>{saving ? 'Saving Profile...' : 'Complete Profile & Enter Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Column: Illustration */}
            <div className="lg:col-span-5 flex justify-center items-center sticky top-24">
              <div className="relative w-full max-w-md">
                <div className="absolute inset-0 bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-3xl -z-10" />
                <picture className="w-full flex justify-center items-center">
                  <source srcSet="/assets/onboard2.webp" type="image/webp" />
                  <source srcSet={onboard2} type="image/png" />
                  <img
                    src={onboard2 || '/assets/onboard2.png'}
                    alt="Job Seeker Profile"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/assets/onboard2.png';
                    }}
                    className="w-full max-h-[360px] object-contain select-none pointer-events-none"
                  />
                </picture>
              </div>
            </div>
          </div>
        ) : (
          /* RECRUITER SETUP STEP WITH MANDATORY COMPANY LOGO & WEBSITE */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Recruiter Verification Profile</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                  Welcome to NaukriPro! 👋
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                  Set up your company recruiting profile. To maintain trust on NaukriPro, recruiters <span className="font-extrabold text-blue-600">must mandatorily provide company logo and company website</span>.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 text-xs font-bold flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
                {/* Recruiter Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Recruiter Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={recruiterName}
                    onChange={(e) => setRecruiterName(e.target.value)}
                    placeholder="e.g. Parva Shah"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Google India / TechWave Solutions"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* MANDATORY: Company Logo */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                      <span>Company Logo (Mandatory)</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Required</span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="w-14 h-14 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                      {companyLogo ? (
                        <img
                          src={companyLogo}
                          alt="Logo Preview"
                          className="w-full h-full object-contain p-1"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://placehold.co/100x100?text=Logo';
                          }}
                        />
                      ) : (
                        <Building2 className="w-6 h-6 text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <input
                        type="url"
                        required
                        value={companyLogo}
                        onChange={(e) => setCompanyLogo(e.target.value)}
                        placeholder="Paste logo image URL (e.g. https://.../logo.png)"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] text-slate-400 font-bold">Quick presets:</span>
                        {presetLogos.map((p) => (
                          <button
                            type="button"
                            key={p.name}
                            onClick={() => setCompanyLogo(p.url)}
                            className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* MANDATORY: Company Website */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                      <Globe className="w-3.5 h-3.5 text-blue-600" />
                      <span>Company Website (Mandatory)</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Required</span>
                  </div>
                  <input
                    type="url"
                    required
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="https://yourcompany.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Must be a reachable website URL used for candidate trust validation.
                  </p>
                </div>

                {/* Designation */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Your Designation
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Talent Acquisition Specialist"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Continue Button */}
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={handleBackAction}
                  className="px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-all flex items-center space-x-1.5 shadow-2xs cursor-pointer group"
                  title="Go back"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={saving}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-wide shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center space-x-2"
                >
                  <span>{saving ? 'Verifying Recruiter...' : 'Complete Profile & Enter Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Column Illustration */}
            <div className="lg:col-span-5 flex justify-center items-center">
              <div className="relative w-full max-w-md">
                <div className="absolute inset-0 bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-3xl -z-10" />
                <picture className="w-full flex justify-center items-center">
                  <source srcSet="/assets/onboard2.webp" type="image/webp" />
                  <source srcSet={onboard2} type="image/png" />
                  <img
                    src={onboard2 || '/assets/onboard2.png'}
                    alt="Recruiter Setup"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/assets/onboard2.png';
                    }}
                    className="w-full max-h-[360px] object-contain select-none pointer-events-none"
                  />
                </picture>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto text-center pt-6 text-[11px] text-slate-400 font-medium">
        © 2026 NaukriPro. Step 2 of 3: Role Personalization.
      </footer>
    </div>
  );
}
