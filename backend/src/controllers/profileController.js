import { supabase, isSupabaseConfigured } from '../config/supabase.js';

export const calculateProfileCompleteness = (profile) => {
  if (!profile) return 0;
  if (profile.role === 'recruiter') {
    let score = 20; // Base
    if (profile.name) score += 15;
    if (profile.designation) score += 15;
    if (profile.company_name) score += 20;
    if (profile.company_logo && profile.company_logo.trim()) score += 15;
    if (profile.company_website && profile.company_website.trim()) score += 15;
    return Math.min(score, 100);
  }

  // Candidate
  let score = 10; // Base account
  if (profile.name && profile.email) score += 15;
  if (profile.headline && profile.headline.trim()) score += 15;
  if (profile.skills && profile.skills.length > 0) score += 20;
  if (profile.experience_years !== undefined && profile.experience_years !== null) score += 10;
  if (profile.desired_role || (profile.domain_interests && profile.domain_interests.length > 0)) score += 10;
  if (profile.resume_storage_path || profile.resume_url) score += 20;
  return Math.min(score, 100);
};

export const getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const activeRoleHeader = req.headers['x-active-role'];
    const isRecruiter = activeRoleHeader === 'recruiter' || req.user.role === 'recruiter';
    const primaryTable = isRecruiter ? 'recruiter_profiles' : 'seeker_profiles';

    let { data: profile } = await supabase
      .from(primaryTable)
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!profile) {
      const { data: fallback } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      profile = fallback;
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    const completion = calculateProfileCompleteness(profile || {});

    // If candidate has a stored resume, generate fresh signed URL for preview
    let signedResumeUrl = null;
    const targetStoragePath = profile?.resume_storage_path || `${userId}/resume.pdf`;
    try {
      const { data: signedData } = await supabase.storage
        .from('resumes')
        .createSignedUrl(targetStoragePath, 900); // 15 mins
      if (signedData?.signedUrl) {
        signedResumeUrl = signedData.signedUrl;
      }
    } catch (e) {}

    return res.status(200).json({
      success: true,
      data: {
        ...profile,
        resume_url: signedResumeUrl || profile?.resume_url,
        profile_completed_percentage: completion,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile.',
      error: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      name,
      headline,
      bio,
      phone,
      location,
      city,
      state,
      country,
      experience_years,
      experience_level,
      desired_role,
      expected_salary,
      notice_period,
      preferred_job_type,
      preferred_work_mode,
      preferred_locations,
      domain_interests,
      skills,
      education,
      work_experience,
      company_name,
      company_website,
      company_logo,
      designation,
      industry,
      company_size,
      company_description,
      onboarding_complete,
      role,
    } = req.body;

    const payload = {};
    if (role !== undefined) {
      payload.role = (role === 'recruiter') ? 'recruiter' : 'seeker';
    }
    if (name !== undefined) payload.name = name;
    if (headline !== undefined) payload.headline = headline;
    if (bio !== undefined) payload.bio = bio;
    if (phone !== undefined) payload.phone = phone;
    if (location !== undefined) payload.location = location;
    if (city !== undefined) payload.city = city;
    if (state !== undefined) payload.state = state;
    if (country !== undefined) payload.country = country;
    if (experience_years !== undefined) payload.experience_years = Number(experience_years);
    if (experience_level !== undefined) payload.experience_level = experience_level;
    if (desired_role !== undefined) payload.desired_role = desired_role;
    if (expected_salary !== undefined) payload.expected_salary = Number(expected_salary);
    if (notice_period !== undefined) payload.notice_period = notice_period;
    if (preferred_job_type !== undefined) payload.preferred_job_type = preferred_job_type;
    if (preferred_work_mode !== undefined) payload.preferred_work_mode = preferred_work_mode;
    if (preferred_locations !== undefined) payload.preferred_locations = preferred_locations;
    if (domain_interests !== undefined) payload.domain_interests = domain_interests;
    if (skills !== undefined) {
      payload.skills = Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (education !== undefined) payload.education = education;
    if (work_experience !== undefined) payload.work_experience = work_experience;

    // Recruiter fields
    if (company_name !== undefined) payload.company_name = company_name;
    if (company_website !== undefined) payload.company_website = company_website;
    if (company_logo !== undefined) payload.company_logo = company_logo;
    if (designation !== undefined) payload.designation = designation;
    if (industry !== undefined) payload.industry = industry;
    if (company_size !== undefined) payload.company_size = company_size;
    if (company_description !== undefined) payload.company_description = company_description;
    if (onboarding_complete !== undefined) payload.onboarding_complete = Boolean(onboarding_complete);

    payload.updated_at = new Date().toISOString();

    const activeRoleHeader = req.headers['x-active-role'];
    const isRecruiter = (payload.role === 'recruiter') || (activeRoleHeader === 'recruiter') || (req.user?.role === 'recruiter');
    const primaryTable = isRecruiter ? 'recruiter_profiles' : 'seeker_profiles';

    // 1. Separate table-specific payloads
    const recruiterAllowed = [
      'name', 'avatar_url', 'phone', 'designation', 'company_name',
      'company_logo', 'company_website', 'industry', 'company_size',
      'company_description', 'bio', 'location', 'verification_status',
      'profile_completed_percentage', 'onboarding_complete', 'updated_at'
    ];

    const seekerAllowed = [
      'name', 'avatar_url', 'phone', 'location', 'city', 'state', 'country',
      'headline', 'bio', 'experience_years', 'experience_level', 'desired_role',
      'expected_salary', 'notice_period', 'preferred_job_type',
      'preferred_work_mode', 'preferred_locations', 'domain_interests',
      'skills', 'target_roles', 'education', 'work_experience',
      'resume_url', 'resume_storage_path', 'resume_file_name',
      'resume_file_size', 'resume_mime_type', 'resume_uploaded_at',
      'profile_completed_percentage', 'onboarding_complete', 'updated_at'
    ];

    const splitPayload = { id: userId, email: req.user.email };
    if (isRecruiter) {
      for (const key of recruiterAllowed) {
        if (payload[key] !== undefined) splitPayload[key] = payload[key];
      }
      if (!splitPayload.name && req.user?.name) splitPayload.name = req.user.name;
    } else {
      for (const key of seekerAllowed) {
        if (payload[key] !== undefined) splitPayload[key] = payload[key];
      }
      if (!splitPayload.name) splitPayload.name = req.user?.name || req.user.email?.split('@')[0] || 'Candidate';
    }

    // 2. Upsert into the dedicated split table
    const { data: splitResult, error: splitErr } = await supabase
      .from(primaryTable)
      .upsert(splitPayload, { onConflict: 'id' })
      .select()
      .maybeSingle();

    if (splitErr) {
      console.warn(`Upsert into ${primaryTable} failed:`, splitErr);
    }

    // 3. Keep legacy profiles table synced
    const legacyPayload = { ...payload };
    delete legacyPayload.industry;
    delete legacyPayload.company_size;
    delete legacyPayload.company_description;

    const { data: updatedLegacy } = await supabase
      .from('profiles')
      .upsert({ id: userId, email: req.user.email, ...legacyPayload }, { onConflict: 'id' })
      .select()
      .maybeSingle();

    const mergedResult = {
      ...(updatedLegacy || {}),
      ...(splitResult || splitPayload),
      role: isRecruiter ? 'recruiter' : 'candidate',
    };

    const completion = calculateProfileCompleteness(mergedResult);

    await supabase.from(primaryTable).update({ profile_completed_percentage: completion }).eq('id', userId);
    await supabase.from('profiles').update({ profile_completed_percentage: completion }).eq('id', userId);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      data: { ...mergedResult, profile_completed_percentage: completion },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
      error: error.message,
    });
  }
};

export const uploadResume = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PDF file uploaded.' });
    }

    const file = req.file;
    // Strict MIME & size check
    if (file.mimetype !== 'application/pdf' && !file.originalname.toLowerCase().endsWith('.pdf')) {
      return res.status(400).json({ success: false, message: 'Invalid format. Only PDF files are permitted.' });
    }

    if (file.size > 5 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'File too large. Maximum PDF size is 5 MB.' });
    }

    const storagePath = `${userId}/resume.pdf`;

    // Upload to private Supabase Storage bucket 'resumes'
    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(storagePath, file.buffer, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (uploadError) throw uploadError;

    // Generate temporary 15-minute signed URL
    const { data: signedData, error: signError } = await supabase.storage
      .from('resumes')
      .createSignedUrl(storagePath, 900);

    if (signError) throw signError;

    // Update user profile in PostgreSQL (both seeker_profiles and profiles)
    const now = new Date().toISOString();
    const resumePayload = {
      resume_storage_path: storagePath,
      resume_file_name: file.originalname,
      resume_name: file.originalname,
      resume_file_size: file.size,
      resume_mime_type: 'application/pdf',
      updated_at: now,
    };

    const { data: updatedSeeker } = await supabase
      .from('seeker_profiles')
      .update(resumePayload)
      .eq('id', userId)
      .select()
      .maybeSingle();

    const { data: updatedLegacy } = await supabase
      .from('profiles')
      .update(resumePayload)
      .eq('id', userId)
      .select()
      .maybeSingle();

    const updatedProfile = updatedSeeker || updatedLegacy || { id: userId, ...resumePayload };

    const completion = calculateProfileCompleteness(updatedProfile);
    await supabase.from('seeker_profiles').update({ profile_completed_percentage: completion }).eq('id', userId);
    await supabase.from('profiles').update({ profile_completed_percentage: completion }).eq('id', userId);

    return res.status(200).json({
      success: true,
      message: 'Resume securely uploaded and attached to your profile!',
      data: {
        ...updatedProfile,
        resume_url: signedData.signedUrl,
        resume_name: file.originalname,
        resume_file_name: file.originalname,
        profile_completed_percentage: completion,
      },
      resume_url: signedData.signedUrl,
      resume_name: file.originalname,
      profile_completed_percentage: completion,
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to upload resume.',
      error: error.message,
    });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const storagePath = `${userId}/resume.pdf`;

    await supabase.storage.from('resumes').remove([storagePath]);

    const clearPayload = {
      resume_storage_path: null,
      resume_file_name: null,
      resume_name: null,
      resume_url: null,
      resume_file_size: null,
      resume_mime_type: null,
      updated_at: new Date().toISOString(),
    };

    await supabase.from('seeker_profiles').update(clearPayload).eq('id', userId);
    await supabase.from('profiles').update(clearPayload).eq('id', userId);

    const completion = calculateProfileCompleteness({ id: userId, ...clearPayload });
    await supabase.from('seeker_profiles').update({ profile_completed_percentage: completion }).eq('id', userId);
    await supabase.from('profiles').update({ profile_completed_percentage: completion }).eq('id', userId);

    return res.status(200).json({
      success: true,
      message: 'Resume removed successfully.',
      profile_completed_percentage: completion,
    });
  } catch (error) {
    console.error('Delete resume error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete resume.',
      error: error.message,
    });
  }
};

/**
 * Recruiter Portal: Search Candidates by Headline, Skills, or Keyword
 */
export const searchCandidates = async (req, res) => {
  try {
    const { headline, query, search, skills, location } = req.query;
    const searchTerm = (headline || query || search || '').trim().toLowerCase();
    const skillTerm = (skills || '').trim().toLowerCase();
    const locationTerm = (location || '').trim().toLowerCase();

    const candidateMap = new Map();

    // 1. Fetch from seeker_profiles table (has full candidate profiles)
    try {
      const { data: seekers } = await supabase.from('seeker_profiles').select('*');
      if (seekers && Array.isArray(seekers)) {
        seekers.forEach((s) => candidateMap.set(s.id, s));
      }
    } catch (_) {}

    // 2. Fetch from profiles table (merge with or add legacy profiles)
    try {
      const { data: profs } = await supabase.from('profiles').select('*');
      if (profs && Array.isArray(profs)) {
        profs.forEach((p) => {
          if (candidateMap.has(p.id)) {
            const existing = candidateMap.get(p.id);
            candidateMap.set(p.id, {
              ...p,
              ...existing,
              name: existing.name || p.name,
              headline: existing.headline || p.headline,
              skills: Array.isArray(existing.skills) && existing.skills.length > 0 ? existing.skills : p.skills,
              education: Array.isArray(existing.education) && existing.education.length > 0 ? existing.education : p.education,
              work_experience: Array.isArray(existing.work_experience) && existing.work_experience.length > 0 ? existing.work_experience : p.work_experience,
              resume_url: existing.resume_url || p.resume_url,
              resume_file_name: existing.resume_file_name || p.resume_file_name || p.resume_name,
            });
          } else if (p.role === 'candidate' || p.role === 'seeker' || p.headline || (Array.isArray(p.skills) && p.skills.length > 0)) {
            candidateMap.set(p.id, p);
          }
        });
      }
    } catch (_) {}

    // 3. Anyone in applications table who applied as a candidate
    try {
      const { data: apps } = await supabase.from('applications').select('candidate_id, resume_snapshot_name, resume_snapshot_path, matched_skills');
      if (apps && Array.isArray(apps)) {
        for (const a of apps) {
          if (!candidateMap.has(a.candidate_id)) {
            const { data: cand } = await supabase.from('profiles').select('*').eq('id', a.candidate_id).maybeSingle();
            if (cand) {
              candidateMap.set(a.candidate_id, {
                ...cand,
                headline: cand.headline || 'Active Candidate',
                skills: cand.skills || a.matched_skills || [],
              });
            }
          }
        }
      }
    } catch (_) {}

    let candidatesList = Array.from(candidateMap.values());

    // Filter by headline, query, skill, location
    let filtered = candidatesList.filter((c) => {
      if (!c.name && !c.headline && (!c.skills || c.skills.length === 0)) return false;

      if (searchTerm) {
        const headlineMatch = (c.headline || '').toLowerCase().includes(searchTerm);
        const nameMatch = (c.name || '').toLowerCase().includes(searchTerm);
        const bioMatch = (c.bio || '').toLowerCase().includes(searchTerm);
        const skillsMatch = Array.isArray(c.skills)
          ? c.skills.some((s) => s.toLowerCase().includes(searchTerm))
          : (c.skills || '').toLowerCase().includes(searchTerm);
        const desiredRoleMatch = (c.desired_role || '').toLowerCase().includes(searchTerm);
        const expMatch = Array.isArray(c.work_experience) && c.work_experience.some(
          (w) => (w.company || '').toLowerCase().includes(searchTerm) || (w.role || '').toLowerCase().includes(searchTerm)
        );
        const eduMatch = Array.isArray(c.education) && c.education.some(
          (ed) => (ed.university || '').toLowerCase().includes(searchTerm) || (ed.degree || '').toLowerCase().includes(searchTerm)
        );

        if (!headlineMatch && !nameMatch && !bioMatch && !skillsMatch && !desiredRoleMatch && !expMatch && !eduMatch) {
          return false;
        }
      }

      if (skillTerm) {
        const hasSkill = Array.isArray(c.skills)
          ? c.skills.some((s) => s.toLowerCase().includes(skillTerm))
          : (c.skills || '').toLowerCase().includes(skillTerm);
        if (!hasSkill) return false;
      }

      if (locationTerm) {
        if (!(c.location || '').toLowerCase().includes(locationTerm)) return false;
      }

      return true;
    });

    // Format candidate objects cleanly
    const enriched = filtered.map((c) => ({
      id: c.id,
      name: c.name || 'Candidate',
      email: c.email || '',
      phone: c.phone || '',
      headline: c.headline || 'Active Job Seeker',
      bio: c.bio || '',
      skills: Array.isArray(c.skills) ? c.skills : (c.skills ? [c.skills] : []),
      location: c.location || 'India',
      experience_years: c.experience_years || 0,
      experience_level: c.experience_level || 'Fresher',
      education: Array.isArray(c.education) ? c.education : [],
      work_experience: Array.isArray(c.work_experience) ? c.work_experience : [],
      resume_url: c.resume_url || null,
      resume_file_name: c.resume_file_name || c.resume_name || null,
      avatar: c.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name || 'Candidate')}&background=0284c7&color=fff`,
      created_at: c.created_at,
    }));

    return res.status(200).json({
      success: true,
      data: enriched,
      count: enriched.length,
    });
  } catch (error) {
    console.error('Search candidates error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to search candidates.',
      error: error.message,
    });
  }
};

/**
 * Seeker Portal: Look for Recruiters and Search Job Openings based on Company Name and Role
 */
export const getRecruitersDirectory = async (req, res) => {
  try {
    const { company, role, search } = req.query;
    const companyQuery = (company || search || '').trim().toLowerCase();
    const roleQuery = (role || '').trim().toLowerCase();

    // 1. Fetch published jobs
    const { data: allJobs } = await supabase
      .from('jobs')
      .select('*')
      .eq('status', 'published');
    const jobsList = allJobs || [];

    const recruiterMap = new Map();

    // 2. Fetch from recruiter_profiles table (has verified company profiles)
    try {
      const { data: recProfs } = await supabase.from('recruiter_profiles').select('*');
      if (recProfs && Array.isArray(recProfs)) {
        recProfs.forEach((r) => {
          if (r.company_name) recruiterMap.set(r.id, r);
        });
      }
    } catch (_) {}

    // 3. Fetch from profiles table (merge or add)
    try {
      const { data: profs } = await supabase.from('profiles').select('*').eq('role', 'recruiter');
      if (profs && Array.isArray(profs)) {
        profs.forEach((p) => {
          if (p.company_name) {
            if (recruiterMap.has(p.id)) {
              const existing = recruiterMap.get(p.id);
              recruiterMap.set(p.id, {
                ...p,
                ...existing,
                company_name: existing.company_name || p.company_name,
                company_logo: existing.company_logo || p.company_logo,
                company_website: existing.company_website || p.company_website,
              });
            } else {
              recruiterMap.set(p.id, p);
            }
          }
        });
      }
    } catch (_) {}

    // 4. Ensure any company with a posted job in jobs table is also included!
    jobsList.forEach((j) => {
      if (j.company) {
        const found = Array.from(recruiterMap.values()).some(
          (r) => (r.company_name || '').toLowerCase() === j.company.toLowerCase()
        );
        if (!found) {
          recruiterMap.set(j.recruiter_id || j.id, {
            id: j.recruiter_id || j.id,
            name: j.company,
            designation: 'Recruiting Lead',
            company_name: j.company,
            company_logo: j.company_logo || null,
            company_website: j.company_website || null,
            industry: j.category || 'Technology',
            company_size: 'Growing Company',
            bio: `Verified employer hiring for ${j.title} on NaukriPro.`,
          });
        }
      }
    });

    // 5. Attach active published jobs to each recruiter
    let directory = Array.from(recruiterMap.values()).map((r) => {
      const matchingJobs = jobsList.filter((j) => {
        const matchId = j.recruiter_id === r.id;
        const matchCompany = (j.company || '').toLowerCase() === (r.company_name || '').toLowerCase();
        return matchId || matchCompany;
      });

      return {
        id: r.id,
        name: r.name || 'Hiring Lead',
        designation: r.designation || 'Recruiter',
        company_name: r.company_name,
        company_logo: r.company_logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.company_name)}&background=0284c7&color=fff`,
        company_website: r.company_website || '',
        industry: r.industry || 'Technology',
        company_size: r.company_size || '1-50 employees',
        bio: r.bio || '',
        email: r.email || '',
        jobs: matchingJobs,
        total_openings: matchingJobs.length,
      };
    });

    // 6. Apply Company & Role search filters
    if (companyQuery) {
      directory = directory.filter((r) => {
        const matchesComp = (r.company_name || '').toLowerCase().includes(companyQuery);
        const matchesRecruiter = (r.name || '').toLowerCase().includes(companyQuery);
        const hasJobMatching = r.jobs.some((j) =>
          (j.title || '').toLowerCase().includes(companyQuery) ||
          (j.company || '').toLowerCase().includes(companyQuery)
        );
        return matchesComp || matchesRecruiter || hasJobMatching;
      });
    }

    if (roleQuery) {
      directory = directory.filter((r) =>
        r.jobs.some((j) => (j.title || '').toLowerCase().includes(roleQuery))
      );
    }

    return res.status(200).json({
      success: true,
      data: directory,
      total_recruiters: directory.length,
    });
  } catch (error) {
    console.error('Get recruiters directory error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve recruiters directory.',
      error: error.message,
    });
  }
};

