import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { calculateJobMatch } from '../utils/matchEngine.js';
import { sendJobInvitationEmail } from '../utils/mailer.js';

export const getAllJobs = async (req, res) => {
  try {
    const { search, category, location, job_type, limit = 50, page = 1 } = req.query;

    let query = supabase
      .from('jobs')
      .select(`
        *,
        recruiter:profiles!jobs_recruiter_id_fkey(name, email, company_name, company_logo, company_website)
      `)
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (category && category !== 'All') {
      query = query.ilike('category', `%${category}%`);
    }

    if (job_type && job_type !== 'All') {
      query = query.ilike('job_type', `%${job_type}%`);
    }

    if (location && location !== 'All') {
      query = query.ilike('location', `%${location}%`);
    }

    if (search && search.trim()) {
      const q = search.trim();
      query = query.or(`title.ilike.%${q}%,company.ilike.%${q}%,description.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    let jobs = data || [];

    // Attach match score if candidate is logged in
    if (req.user && (req.user.role === 'candidate' || req.user.role === 'seeker')) {
      jobs = jobs.map((job) => {
        const matchData = calculateJobMatch(job, req.user);
        return { ...job, match: matchData, matchScore: matchData.matchScore };
      });
      // Sort by best match score for candidate
      jobs.sort((a, b) => (b.match?.matchScore || 0) - (a.match?.matchScore || 0));
    }

    return res.status(200).json({
      success: true,
      data: jobs,
      total: jobs.length,
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve jobs.',
      error: error.message,
    });
  }
};

export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: job, error } = await supabase
      .from('jobs')
      .select(`
        *,
        recruiter:profiles!jobs_recruiter_id_fkey(name, email, company_name, company_logo, company_website)
      `)
      .eq('id', id)
      .single();

    if (error || !job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    let matchData = null;
    if (req.user && (req.user.role === 'candidate' || req.user.role === 'seeker')) {
      matchData = calculateJobMatch(job, req.user);
    }

    return res.status(200).json({
      success: true,
      data: { ...job, match: matchData, matchScore: matchData?.matchScore || 0 },
    });
  } catch (error) {
    console.error('Error fetching job by ID:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching job details.',
      error: error.message,
    });
  }
};

export const createJob = async (req, res) => {
  try {
    const recruiter_id = req.user.id;

    // Verify recruiter verification requirements: company name, logo, website
    const company = req.user.company_name || req.body.company;
    const company_logo = req.user.company_logo || req.body.company_logo;
    const company_website = req.user.company_website || req.body.company_website;

    if (!company_logo || !company_website) {
      return res.status(400).json({
        success: false,
        message: 'Company verification required: Please complete your company logo and company website in your profile before publishing jobs.',
      });
    }

    const {
      title,
      category = 'Software Engineering',
      job_type = 'Full-time',
      work_mode = 'Remote',
      experience_level = '0-2 Years',
      min_experience = 0,
      max_experience = 2,
      required_skills = [],
      salary_min = 0,
      salary_max = 0,
      vacancies = 1,
      location = 'Remote',
      description,
      responsibilities,
      requirements,
      status = 'published',
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Job Title and Description are required.',
      });
    }

    const newJobPayload = {
      recruiter_id,
      title,
      company: company || 'Company',
      company_logo,
      company_website,
      category,
      job_type,
      work_mode,
      experience_level,
      min_experience: Number(min_experience) || 0,
      max_experience: Number(max_experience) || 2,
      required_skills: Array.isArray(required_skills)
        ? required_skills
        : (required_skills || '').split(',').map((s) => s.trim()).filter(Boolean),
      salary_min: Number(salary_min) || 0,
      salary_max: Number(salary_max) || 0,
      vacancies: Number(vacancies) || 1,
      location,
      description,
      responsibilities: responsibilities || '',
      requirements: requirements || '',
      status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: created, error } = await supabase
      .from('jobs')
      .insert(newJobPayload)
      .select()
      .single();

    if (error) throw error;

    // Notify candidates whose skills match this newly published job
    try {
      const jobSkills = (created.required_skills || []).map((s) => s.toLowerCase().trim());
      if (jobSkills.length > 0) {
        let candidates = [];
        const { data: seekers } = await supabase.from('seeker_profiles').select('id, name, skills');
        if (seekers && seekers.length > 0) {
          candidates = seekers;
        } else {
          const { data: profs } = await supabase.from('profiles').select('id, name, skills');
          candidates = profs || [];
        }

        const alerts = [];
        for (const c of candidates) {
          const cSkills = (c.skills || []).map((s) => s.toLowerCase().trim());
          const hasMatch = cSkills.some((cs) => jobSkills.some((js) => js.includes(cs) || cs.includes(js)));
          if (hasMatch) {
            alerts.push({
              user_id: c.id,
              title: `New Job Match: ${created.title}`,
              message: `${created.company} just posted "${created.title}" (${created.location}) which matches your technical skills!`,
              type: 'job_match',
              job_id: created.id,
            });
          }
        }

        if (alerts.length > 0) {
          await supabase.from('notifications').insert(alerts);
        }
      }
    } catch (notifErr) {
      console.warn('Failed to dispatch candidate job match notifications:', notifErr);
    }

    return res.status(201).json({
      success: true,
      message: 'Opening published live to candidate feeds!',
      data: created,
    });
  } catch (error) {
    console.error('Create job error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create job opening.',
      error: error.message,
    });
  }
};

export const getRecruiterJobs = async (req, res) => {
  try {
    const recruiter_id = req.user.id;

    const { data: jobs, error } = await supabase
      .from('jobs')
      .select('*, applications:applications(count)')
      .eq('recruiter_id', recruiter_id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formatted = (jobs || []).map((j) => ({
      ...j,
      applicant_count: j.applications?.[0]?.count || 0,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
      total: formatted.length,
    });
  } catch (error) {
    console.error('Get recruiter jobs error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your posted jobs.',
      error: error.message,
    });
  }
};

export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const recruiter_id = req.user.id;

    const { data: existing, error: findError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .eq('recruiter_id', recruiter_id)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ success: false, message: 'Job not found or unauthorized.' });
    }

    const {
      title,
      category,
      job_type,
      work_mode,
      experience_level,
      min_experience,
      max_experience,
      salary_min,
      salary_max,
      vacancies,
      location,
      description,
      responsibilities,
      requirements,
      required_skills,
      status,
    } = req.body;

    const updatePayload = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) updatePayload.title = title;
    if (category !== undefined) updatePayload.category = category;
    if (job_type !== undefined) updatePayload.job_type = job_type;
    if (work_mode !== undefined) updatePayload.work_mode = work_mode;
    if (experience_level !== undefined) updatePayload.experience_level = experience_level;
    if (min_experience !== undefined) updatePayload.min_experience = Number(min_experience) || 0;
    if (max_experience !== undefined) updatePayload.max_experience = Number(max_experience) || 0;
    if (salary_min !== undefined) updatePayload.salary_min = Number(salary_min) || 0;
    if (salary_max !== undefined) updatePayload.salary_max = Number(salary_max) || 0;
    if (vacancies !== undefined) updatePayload.vacancies = Number(vacancies) || 1;
    if (location !== undefined) updatePayload.location = location;
    if (description !== undefined) updatePayload.description = description;
    if (responsibilities !== undefined) updatePayload.responsibilities = responsibilities;
    if (requirements !== undefined) updatePayload.requirements = requirements;
    if (status !== undefined) updatePayload.status = status;
    if (required_skills !== undefined) {
      updatePayload.required_skills = Array.isArray(required_skills)
        ? required_skills
        : (required_skills || '').split(',').map((s) => s.trim()).filter(Boolean);
    }

    const { data: updated, error: updateError } = await supabase
      .from('jobs')
      .update(updatePayload)
      .eq('id', id)
      .eq('recruiter_id', recruiter_id)
      .select()
      .single();

    if (updateError) throw updateError;

    return res.status(200).json({
      success: true,
      message: 'Job details updated successfully.',
      data: updated,
    });
  } catch (error) {
    console.error('Update job error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update job opening.',
      error: error.message,
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const recruiter_id = req.user.id;

    const { data: existing, error: findError } = await supabase
      .from('jobs')
      .select('id')
      .eq('id', id)
      .eq('recruiter_id', recruiter_id)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ success: false, message: 'Job not found or unauthorized.' });
    }

    // Clean up dependent rows in saved_jobs and applications
    await supabase.from('saved_jobs').delete().eq('job_id', id);
    await supabase.from('applications').delete().eq('job_id', id);

    const { error: deleteError } = await supabase
      .from('jobs')
      .delete()
      .eq('id', id)
      .eq('recruiter_id', recruiter_id);

    if (deleteError) throw deleteError;

    return res.status(200).json({
      success: true,
      message: 'Job opening closed and removed successfully.',
    });
  } catch (error) {
    console.error('Delete job error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete job opening.',
      error: error.message,
    });
  }
};

// Saved Jobs (Bookmarks)
export const saveJob = async (req, res) => {
  try {
    const candidate_id = req.user.id;
    const { jobId } = req.params;

    const { error } = await supabase
      .from('saved_jobs')
      .insert({ candidate_id, job_id: jobId })
      .select();

    if (error && error.code !== '23505') throw error; // ignore duplicate bookmark

    return res.status(200).json({ success: true, message: 'Job saved to bookmarks.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to save job.', error: error.message });
  }
};

export const unsaveJob = async (req, res) => {
  try {
    const candidate_id = req.user.id;
    const { jobId } = req.params;

    await supabase
      .from('saved_jobs')
      .delete()
      .eq('candidate_id', candidate_id)
      .eq('job_id', jobId);

    return res.status(200).json({ success: true, message: 'Job removed from bookmarks.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to unsave job.', error: error.message });
  }
};

export const getMySavedJobs = async (req, res) => {
  try {
    const candidate_id = req.user.id;

    const { data, error } = await supabase
      .from('saved_jobs')
      .select('job_id, jobs(*)')
      .eq('candidate_id', candidate_id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const saved = (data || []).map((item) => item.jobs).filter(Boolean);
    return res.status(200).json({ success: true, data: saved });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve saved jobs.', error: error.message });
  }
};

/**
 * Recruiter Portal: Invite a candidate to apply for a role (sends email & in-app notification)
 */
export const inviteCandidateToApply = async (req, res) => {
  try {
    const recruiter_id = req.user.id;
    const { candidate_id, job_id, custom_message } = req.body;

    if (!candidate_id || !job_id) {
      return res.status(400).json({ success: false, message: 'candidate_id and job_id are required.' });
    }

    // 1. Fetch job details
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*, profiles!jobs_recruiter_id_fkey(name, email, company_name)')
      .eq('id', job_id)
      .single();

    if (jobError || !job) {
      return res.status(404).json({ success: false, message: 'Job opening not found.' });
    }

    // 2. Fetch candidate details
    let { data: candidate } = await supabase
      .from('profiles')
      .select('id, name, email, headline')
      .eq('id', candidate_id)
      .maybeSingle();

    if (!candidate) {
      const fallback = await supabase.from('seeker_profiles').select('id, name, email, headline').eq('id', candidate_id).maybeSingle();
      candidate = fallback.data;
    }

    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found.' });
    }

    // 3. Dispatch real / simulated email via mailer
    const mailResult = await sendJobInvitationEmail({
      toEmail: candidate.email,
      candidateName: candidate.name,
      recruiterName: job.profiles?.name || req.user.name || 'Recruiter',
      companyName: job.company || job.profiles?.company_name || 'Hiring Company',
      jobTitle: job.title,
      customMessage,
      jobId: job.id,
    });

    // 4. Create in-app notification for the candidate
    try {
      await supabase.from('notifications').insert({
        user_id: candidate.id,
        title: `🌟 Invitation to Apply: ${job.title}`,
        message: `${job.company} invited you to apply for their "${job.title}" opening!${custom_message ? ` Note: "${custom_message}"` : ''}`,
        type: 'job_invitation',
        job_id: job.id,
      });
    } catch (_) {}

    // 5. Try inserting into job_invitations if table exists
    try {
      await supabase.from('job_invitations').insert({
        job_id: job.id,
        candidate_id: candidate.id,
        recruiter_id,
        message: custom_message || '',
        status: 'invited',
      });
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Invitation successfully sent to ${candidate.name} (${candidate.email})!`,
      mailResult,
    });
  } catch (error) {
    console.error('Invite candidate error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to send invitation.',
      error: error.message,
    });
  }
};
