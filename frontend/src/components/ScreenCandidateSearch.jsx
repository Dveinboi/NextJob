import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Search,
  User,
  Mail,
  Briefcase,
  MapPin,
  GraduationCap,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileText,
  X,
  ArrowLeft,
  ChevronRight,
  Award,
  Clock
} from 'lucide-react';

export default function ScreenCandidateSearch({ onBack, onTriggerToast, initialSearch = '' }) {
  const [allCandidates, setAllCandidates] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [headlineQuery, setHeadlineQuery] = useState(initialSearch || '');
  const [skillQuery, setSkillQuery] = useState('');
  const [fetchError, setFetchError] = useState('');

  // Modals state
  const [viewingCandidate, setViewingCandidate] = useState(null);
  const [invitingCandidate, setInvitingCandidate] = useState(null);

  // Recruiter's own jobs for invitation dropdown
  const [myJobs, setMyJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [customInviteMsg, setCustomInviteMsg] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);
  const [inviteSuccessMsg, setInviteSuccessMsg] = useState('');
  const [inviteErrorMsg, setInviteErrorMsg] = useState('');

  useEffect(() => {
    fetchCandidates(initialSearch || '', skillQuery);
    fetchMyJobs();
  }, []);

  useEffect(() => {
    if (initialSearch !== undefined && initialSearch !== '') {
      setHeadlineQuery(initialSearch);
      fetchCandidates(initialSearch, skillQuery);
    }
  }, [initialSearch]);

  const applyCandidateFilter = (list, hQ, sQ) => {
    let result = list;
    if (hQ.trim()) {
      const q = hQ.trim().toLowerCase();
      result = result.filter((c) => {
        const matchHead = (c.headline || '').toLowerCase().includes(q);
        const matchName = (c.name || '').toLowerCase().includes(q);
        const matchBio = (c.bio || '').toLowerCase().includes(q);
        const matchSkills = Array.isArray(c.skills) && c.skills.some((s) => s.toLowerCase().includes(q));
        const matchExp = Array.isArray(c.work_experience) && c.work_experience.some(
          (w) => (w.company || '').toLowerCase().includes(q) || (w.role || '').toLowerCase().includes(q)
        );
        const matchEdu = Array.isArray(c.education) && c.education.some(
          (ed) => (ed.university || '').toLowerCase().includes(q) || (ed.degree || '').toLowerCase().includes(q)
        );
        return matchHead || matchName || matchBio || matchSkills || matchExp || matchEdu;
      });
    }
    if (sQ.trim()) {
      const sq = sQ.trim().toLowerCase();
      result = result.filter((c) =>
        Array.isArray(c.skills) && c.skills.some((s) => s.toLowerCase().includes(sq))
      );
    }
    return result;
  };

  const handleHeadlineChange = (val) => {
    setHeadlineQuery(val);
    setCandidates(applyCandidateFilter(allCandidates, val, skillQuery));
  };

  const handleSkillChange = (val) => {
    setSkillQuery(val);
    setCandidates(applyCandidateFilter(allCandidates, headlineQuery, val));
  };

  const fetchMyJobs = async () => {
    try {
      const res = await api.getRecruiterJobs();
      if (res.success && res.data) {
        setMyJobs(res.data);
        if (res.data.length > 0) {
          setSelectedJobId(res.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCandidates = async (headline = headlineQuery, skill = skillQuery) => {
    setLoading(true);
    setFetchError('');
    try {
      const res = await api.searchCandidates({
        headline: headline.trim(),
        skills: skill.trim()
      });
      if (res.success && res.data) {
        setAllCandidates(res.data);
        setCandidates(res.data);
      } else {
        setFetchError(res.message || 'Unable to load candidates.');
      }
    } catch (err) {
      console.error(err);
      setFetchError('Network error while searching candidates.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCandidates(headlineQuery, skillQuery);
  };

  const handleQuickHeadline = (tag) => {
    setHeadlineQuery(tag);
    setCandidates(applyCandidateFilter(allCandidates, tag, skillQuery));
    fetchCandidates(tag, skillQuery);
  };

  const handleOpenInviteModal = (candidate) => {
    setInvitingCandidate(candidate);
    setInviteSuccessMsg('');
    setInviteErrorMsg('');
    const defaultJob = myJobs.length > 0 ? myJobs[0] : null;
    const jobTitle = defaultJob ? defaultJob.title : 'open role';
    const compName = defaultJob ? defaultJob.company : 'our team';
    setCustomInviteMsg(
      `Hello ${candidate.name}, we reviewed your background ("${candidate.headline || 'Profile'}") and would love to personally invite you to apply for our ${jobTitle} opening at ${compName}.`
    );
  };

  const handleSendInvitation = async (e) => {
    e.preventDefault();
    if (!selectedJobId) {
      setInviteErrorMsg('Please select a job opening to invite the candidate for.');
      return;
    }

    setSendingInvite(true);
    setInviteErrorMsg('');
    setInviteSuccessMsg('');

    try {
      const res = await api.inviteCandidate({
        candidate_id: invitingCandidate.id,
        job_id: selectedJobId,
        custom_message: customInviteMsg
      });

      if (res.success) {
        setInviteSuccessMsg(`🎉 Invitation email dispatched to ${invitingCandidate.email} and notification delivered!`);
        if (onTriggerToast) {
          onTriggerToast(`🎉 Invitation sent to ${invitingCandidate.name}!`);
        }
        setTimeout(() => {
          setInvitingCandidate(null);
          setInviteSuccessMsg('');
        }, 2500);
      } else {
        setInviteErrorMsg(res.message || 'Failed to dispatch invitation.');
      }
    } catch (err) {
      console.error(err);
      setInviteErrorMsg('Network error while dispatching invitation.');
    } finally {
      setSendingInvite(false);
    }
  };

  const popularHeadlines = [
    'Frontend Developer',
    'Full Stack Engineer',
    'React Specialist',
    'Backend Engineer',
    'Software Engineer',
    'Python Developer'
  ];

  return (
    <div className="space-y-6 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-blue-600 shadow-xs transition-all cursor-pointer group flex-shrink-0"
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            </button>
          )}
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Search Candidates & Talent
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-black">
                {candidates.length} Available
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Discover candidates by their profile headline, view full credentials, and invite top matches directly to your company openings
            </p>
          </div>
        </div>
      </div>

      {/* Headline & Skill Search Filter Form */}
      <form onSubmit={handleSearchSubmit} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Headline Search Input */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={headlineQuery}
              onChange={(e) => handleHeadlineChange(e.target.value)}
              placeholder="Search candidate headline (e.g. Full Stack Developer, React, SDE)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Skill Filter Input */}
          <div className="sm:col-span-4 relative">
            <Sparkles className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={skillQuery}
              onChange={(e) => handleSkillChange(e.target.value)}
              placeholder="Filter by skill (e.g. Node.js, Python)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="sm:col-span-2 flex items-center space-x-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer text-center"
            >
              Search
            </button>
            {(headlineQuery || skillQuery) && (
              <button
                type="button"
                onClick={() => {
                  setHeadlineQuery('');
                  setSkillQuery('');
                  fetchCandidates('', '');
                }}
                className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all cursor-pointer"
                title="Clear Filters"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Headline Preset Badges */}
        <div className="flex items-center space-x-2 overflow-x-auto pt-1 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-400 whitespace-nowrap">Suggested:</span>
          {popularHeadlines.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleQuickHeadline(tag)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                headlineQuery === tag
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </form>

      {/* Candidate Cards Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-400">Searching matching candidate profiles...</p>
        </div>
      ) : candidates.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-3">
          <User className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800">No candidates found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {fetchError || `No job seekers matched your query "${headlineQuery || skillQuery}". Try broadening your search or resetting filters.`}
          </p>
          <button
            type="button"
            onClick={() => {
              setHeadlineQuery('');
              setSkillQuery('');
              fetchCandidates('', '');
            }}
            className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs hover:bg-blue-100 cursor-pointer"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((c) => {
            return (
              <div
                key={c.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 hover:border-blue-400 transition-all shadow-xs flex flex-col justify-between space-y-4 text-left group"
              >
                <div className="space-y-3">
                  {/* Top Candidate Avatar & Name */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center space-x-3.5">
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-xs flex-shrink-0"
                      />
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {c.name}
                        </h3>
                        <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-medium">
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{c.location || 'India'}</span>
                          </span>
                          <span>•</span>
                          <span>{c.experience_years ? `${c.experience_years} yrs exp` : c.experience_level}</span>
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[10px] font-black border border-blue-200">
                      Active
                    </span>
                  </div>

                  {/* Headline prominently highlighted */}
                  <div className="p-2.5 rounded-2xl bg-blue-50/70 border border-blue-100/80">
                    <p className="text-xs font-bold text-blue-900 line-clamp-2">
                      {c.headline || 'Job Seeker seeking relevant opportunities'}
                    </p>
                  </div>

                  {/* Education / Experience snippet */}
                  {(c.education?.length > 0 || c.work_experience?.length > 0) && (
                    <div className="text-[11px] text-slate-500 font-medium space-y-1">
                      {c.education?.[0] && (
                        <div className="flex items-center space-x-1.5 line-clamp-1">
                          <GraduationCap className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>
                            {c.education[0].degree ? `${c.education[0].degree} from ` : ''}
                            {c.education[0].university || ''}
                            {c.education[0].percentage ? ` (${c.education[0].percentage})` : ''}
                          </span>
                        </div>
                      )}
                      {c.work_experience?.[0] && (
                        <div className="flex items-center space-x-1.5 line-clamp-1">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>
                            {c.work_experience[0].role ? `${c.work_experience[0].role} at ` : ''}
                            {c.work_experience[0].company || ''}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Skills badges */}
                  {c.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {c.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold"
                        >
                          {skill}
                        </span>
                      ))}
                      {c.skills.length > 4 && (
                        <span className="text-[10px] text-slate-400 font-bold self-center">
                          +{c.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Action Buttons: View Profile & Mail Invitation */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setViewingCandidate(c)}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer"
                  >
                    View Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenInviteModal(c)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Invite to Apply</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal 1: Full Candidate Profile Preview Modal */}
      {viewingCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto text-left">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <img
                  src={viewingCandidate.avatar}
                  alt={viewingCandidate.name}
                  className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-sm"
                />
                <div>
                  <h2 className="text-xl font-black text-slate-900">{viewingCandidate.name}</h2>
                  <p className="text-xs font-bold text-blue-600">{viewingCandidate.headline}</p>
                  <p className="text-xs text-slate-400">{viewingCandidate.location || 'India'} • {viewingCandidate.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingCandidate(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Candidate Bio */}
            {viewingCandidate.bio && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">About Candidate</h4>
                <p className="text-xs text-slate-700 leading-relaxed">{viewingCandidate.bio}</p>
              </div>
            )}

            {/* Education History */}
            {viewingCandidate.education?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                  <GraduationCap className="w-4 h-4 text-slate-400" />
                  <span>Education</span>
                </h4>
                <div className="space-y-2">
                  {viewingCandidate.education.map((edu, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                      <p className="font-bold text-slate-900">{edu.degree || 'Degree'}</p>
                      <p className="text-slate-600">{edu.university || 'University'}</p>
                      {edu.percentage && <p className="text-[11px] text-blue-600 font-bold">Score: {edu.percentage}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Work Experience */}
            {viewingCandidate.work_experience?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  <span>Work Experience</span>
                </h4>
                <div className="space-y-2">
                  {viewingCandidate.work_experience.map((w, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                      <p className="font-bold text-slate-900">{w.role || 'Role'}</p>
                      <p className="text-slate-600">{w.company || 'Company'}</p>
                      {w.duration && <p className="text-[11px] text-slate-400">{w.duration}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {viewingCandidate.skills?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">Skills & Tech Stack</h4>
                <div className="flex flex-wrap gap-1.5">
                  {viewingCandidate.skills.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Resume button */}
            {viewingCandidate.resume_url && (
              <div>
                <a
                  href={viewingCandidate.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-all"
                >
                  <FileText className="w-4 h-4 text-rose-500" />
                  <span>View Uploaded Resume (PDF)</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setViewingCandidate(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewingCandidate;
                  setViewingCandidate(null);
                  handleOpenInviteModal(target);
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1.5"
              >
                <Mail className="w-4 h-4" />
                <span>Invite to Apply</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: "Invite Candidate to Apply" Form Modal */}
      {invitingCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 text-left">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center space-x-2">
                  <span>Invite Candidate to Apply</span>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </h3>
                <p className="text-xs text-slate-500 font-medium pt-0.5">
                  Send an official invitation email & in-app notification to {invitingCandidate.name} ({invitingCandidate.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvitingCandidate(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inviteSuccessMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{inviteSuccessMsg}</span>
              </div>
            )}

            {inviteErrorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>{inviteErrorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSendInvitation} className="space-y-4">
              {/* Select Job Opening */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  Select Role to Invite For *
                </label>
                {myJobs.length === 0 ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                    You have not published any job openings yet. Please post an opening first to invite candidates.
                  </div>
                ) : (
                  <select
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    {myJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} • {j.company} ({j.location})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Custom Invitation Message */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-600 mb-1.5">
                  Personalized Invitation Note
                </label>
                <textarea
                  rows={4}
                  value={customInviteMsg}
                  onChange={(e) => setCustomInviteMsg(e.target.value)}
                  placeholder="Include a personal message explaining why their profile stands out..."
                  className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setInvitingCandidate(null)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingInvite || myJobs.length === 0}
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-blue-500/25 transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  {sendingInvite ? (
                    <span>Dispatching Email...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Invitation Email</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
