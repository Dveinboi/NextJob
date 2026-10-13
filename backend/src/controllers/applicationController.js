import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { calculateJobMatch } from '../utils/matchEngine.js';

export const applyToJob = async (req, res) => {
  try {
    const candidate_id = req.user.id;
    const { job_id, cover_note } = req.body;

    if (!job_id) {
      return res.status(400).json({ success: false, message: 'job_id is required.' });
    }

    // 1. Fetch job details
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', job_id)
      .single();

    if (jobError || !job) {
      return res.status(404).json({ success: false, message: 'Job opening not found.' });
    }

    if (job.status !== 'published') {
      return res.status(400).json({ success: false, message: 'This job is no longer accepting applications.' });
    }

    // 2. Fetch fresh candidate profile from seeker_profiles
    let { data: candidateProfile } = await supabase
      .from('seeker_profiles')
      .select('*')
      .eq('id', candidate_id)
      .maybeSingle();

    if (!candidateProfile) {
      const { data: fallback } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', candidate_id)
        .maybeSingle();
      candidateProfile = fallback;
    }

    if (!candidateProfile) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found.' });
    }

    // 3. Verify resume exists
    const hasResume = Boolean(
      candidateProfile.resume_storage_path ||
      candidateProfile.resume_url ||
      candidateProfile.resume_file_name
    );

    if (!hasResume) {
      return res.status(400).json({
        success: false,
        message: 'Resume required: Please upload your resume in your profile before applying.',
        needsResume: true,
      });
    }

    // 4. Check for duplicate application
    const { data: existingApp } = await supabase
      .from('applications')
      .select('id')
      .eq('job_id', job_id)
      .eq('candidate_id', candidate_id)
      .maybeSingle();

    if (existingApp) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this position.',
      });
    }

    // 5. Calculate transparent match score
    const matchResult = calculateJobMatch(job, candidateProfile);

    // 6. Snapshot current resume reference
    const resumeSnapshotPath = candidateProfile.resume_storage_path || null;
    const resumeSnapshotName = candidateProfile.resume_file_name || 'candidate_resume.pdf';

    const applicationPayload = {
      job_id,
      candidate_id,
      cover_note: cover_note || '',
      resume_snapshot_path: resumeSnapshotPath,
      resume_snapshot_name: resumeSnapshotName,
      match_score: matchResult.matchScore,
      matched_skills: matchResult.matchedSkills,
      missing_skills: matchResult.missingSkills,
      status: 'applied',
      applied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: newApp, error: appError } = await supabase
      .from('applications')
      .insert(applicationPayload)
      .select()
      .single();

    if (appError) throw appError;

    // 7. Audit log initial status
    await supabase.from('application_status_history').insert({
      application_id: newApp.id,
      old_status: null,
      new_status: 'applied',
      changed_by: candidate_id,
      feedback: cover_note || 'Application submitted',
    });

    // 8. Notification to recruiter
    await supabase.from('notifications').insert({
      user_id: job.recruiter_id,
      title: 'New Applicant Received',
      message: `${candidateProfile.name} applied for "${job.title}" with a ${matchResult.matchScore}% Match Score.`,
      type: 'new_application',
      application_id: newApp.id,
      job_id: job.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully with your verified profile & resume!',
      data: newApp,
      match: matchResult,
    });
  } catch (error) {
    console.error('Apply to Job Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit application.',
      error: error.message,
    });
  }
};

export const getCandidateApplications = async (req, res) => {
  try {
    const candidate_id = req.user.id;

    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        jobs (
          id,
          title,
          company,
          company_logo,
          company_website,
          location,
          job_type,
          salary_min,
          salary_max
        ),
        application_status_history (
          id,
          old_status,
          new_status,
          feedback,
          created_at
        )
      `)
      .eq('candidate_id', candidate_id)
      .order('applied_at', { ascending: false });

    if (error) throw error;

    return res.status(200).json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error('Get candidate applications error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications.',
      error: error.message,
    });
  }
};

export const getJobApplicantsForRecruiter = async (req, res) => {
  try {
    const recruiter_id = req.user.id;
    const { jobId } = req.params;

    // Verify job belongs to this recruiter
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('id, title, recruiter_id')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    if (job.recruiter_id !== recruiter_id) {
      return res.status(403).json({ success: false, message: 'Unauthorized: You do not own this job posting.' });
    }

    const { data: applicants, error: appError } = await supabase
      .from('applications')
      .select(`
        *,
        candidate:profiles!applications_candidate_id_fkey(
          id,
          name,
          email,
          phone,
          location,
          avatar_url,
          headline,
          bio,
          experience_years,
          skills,
          education,
          work_experience,
          resume_storage_path,
          resume_file_name
        )
      `)
      .eq('job_id', jobId)
      .order('applied_at', { ascending: false });

    if (appError) throw appError;

    // Map profiles and generate signed resume URLs where available
    const enriched = await Promise.all(
      (applicants || []).map(async (app) => {
        let signedUrl = null;
        const resumePath = app.resume_snapshot_path || app.candidate?.resume_storage_path;
        if (resumePath) {
          const { data: signed } = await supabase.storage.from('resumes').createSignedUrl(resumePath, 900);
          signedUrl = signed?.signedUrl || null;
        }

        return {
          ...app,
          profiles: app.candidate, // backward compatibility for UI component
          resume_url: signedUrl,
        };
      })
    );

    return res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    console.error('Get job applicants error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve applicants.',
      error: error.message,
    });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const recruiter_id = req.user.id;
    const { id } = req.params;
    const { status, recruiter_notes } = req.body;

    const validStatuses = ['applied', 'under_review', 'shortlisted', 'accepted', 'hired', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status transition value.' });
    }

    // Verify application and job ownership
    const { data: application, error: fetchError } = await supabase
      .from('applications')
      .select(`
        *,
        jobs (id, title, company, recruiter_id)
      `)
      .eq('id', id)
      .single();

    if (fetchError || !application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (application.jobs.recruiter_id !== recruiter_id) {
      return res.status(403).json({ success: false, message: 'Unauthorized: You do not own this job opening.' });
    }

    const oldStatus = application.status;
    const now = new Date().toISOString();

    // 1. Update application status & notes
    const { data: updated, error: updateError } = await supabase
      .from('applications')
      .update({
        status,
        recruiter_notes: recruiter_notes !== undefined ? recruiter_notes : application.recruiter_notes,
        updated_at: now,
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      if (updateError.code === '23514' || updateError.message?.includes('check constraint')) {
        return res.status(400).json({
          success: false,
          needsSqlMigration: true,
          message: "Database constraint check: To enable 'hired' status in Supabase, please run the SQL query: ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS applications_status_check; ALTER TABLE public.applications ADD CONSTRAINT applications_status_check CHECK (status IN ('applied', 'under_review', 'shortlisted', 'accepted', 'rejected', 'hired'));",
          error: updateError.message
        });
      }
      throw updateError;
    }

    // 2. Record in audit history
    try {
      await supabase.from('application_status_history').insert({
        application_id: id,
        old_status: oldStatus,
        new_status: status,
        changed_by: recruiter_id,
        feedback: recruiter_notes || `Status changed from ${oldStatus} to ${status}`,
        created_at: now,
      });
    } catch (_) {}

    // 3. Notify candidate in real-time
    try {
      const isHired = status === 'hired';
      const notifTitle = isHired ? '🎉 Congratulations: You are HIRED!' : `Application Status: ${status.replace('_', ' ').toUpperCase()}`;
      const notifMsg = isHired
        ? `🎉 Congratulations! You have been selected and HIRED for "${application.jobs.title}" at ${application.jobs.company}! ${recruiter_notes ? `Note: "${recruiter_notes}"` : ''}`
        : `Your application for "${application.jobs.title}" at ${application.jobs.company} was updated to "${status.replace('_', ' ')}"${recruiter_notes ? `: "${recruiter_notes}"` : '.'}`;

      await supabase.from('notifications').insert({
        user_id: application.candidate_id,
        title: notifTitle,
        message: notifMsg,
        type: 'application_status',
        application_id: id,
        job_id: application.job_id,
      });
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Candidate application status updated to ${status}.`,
      data: updated,
    });
  } catch (error) {
    console.error('Update status error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update application status.',
      error: error.message,
    });
  }
};

export const getApplicationResumeSignedUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const { data: application, error } = await supabase
      .from('applications')
      .select(`
        id,
        candidate_id,
        resume_snapshot_path,
        jobs (recruiter_id)
      `)
      .eq('id', id)
      .single();

    if (error || !application) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    // Authorization: User must be either the candidate who applied, OR the recruiter who posted the job
    const isCandidateOwner = application.candidate_id === userId;
    const isJobRecruiter = application.jobs?.recruiter_id === userId;

    if (!isCandidateOwner && !isJobRecruiter) {
      return res.status(403).json({ success: false, message: 'Forbidden: You are not authorized to view this resume.' });
    }

    if (!application.resume_snapshot_path) {
      return res.status(404).json({ success: false, message: 'No resume attached to this application.' });
    }

    const { data: signed, error: signError } = await supabase.storage
      .from('resumes')
      .createSignedUrl(application.resume_snapshot_path, 900); // 15 mins

    if (signError) throw signError;

    return res.status(200).json({
      success: true,
      signedUrl: signed.signedUrl,
    });
  } catch (error) {
    console.error('Resume signed URL error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate secure resume URL.',
      error: error.message,
    });
  }
};

export const bulkUpdateApplicationStatus = async (req, res) => {
  try {
    const recruiter_id = req.user.id;
    const { application_ids, status, recruiter_notes } = req.body;

    if (!Array.isArray(application_ids) || application_ids.length === 0) {
      return res.status(400).json({ success: false, message: 'application_ids must be a non-empty array.' });
    }

    const validStatuses = ['applied', 'under_review', 'shortlisted', 'accepted', 'hired', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status transition value.' });
    }

    // Verify all applications belong to jobs owned by this recruiter
    const { data: applications, error: fetchError } = await supabase
      .from('applications')
      .select(`
        id,
        candidate_id,
        job_id,
        status,
        jobs (id, title, company, recruiter_id)
      `)
      .in('id', application_ids);

    if (fetchError) throw fetchError;

    // Filter only those owned by recruiter
    const authorizedApps = (applications || []).filter(
      (app) => app.jobs && app.jobs.recruiter_id === recruiter_id
    );

    if (authorizedApps.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'No authorized applications found to update.',
      });
    }

    const authorizedIds = authorizedApps.map((a) => a.id);
    const now = new Date().toISOString();

    // 1. Bulk update applications status
    const { data: updated, error: updateError } = await supabase
      .from('applications')
      .update({
        status,
        recruiter_notes: recruiter_notes || `Bulk updated to ${status}`,
        updated_at: now,
      })
      .in('id', authorizedIds)
      .select();

    if (updateError) throw updateError;

    // 2. Audit history entries in bulk
    try {
      const historyRows = authorizedApps.map((app) => ({
        application_id: app.id,
        old_status: app.status,
        new_status: status,
        changed_by: recruiter_id,
        feedback: recruiter_notes || `Bulk status update to ${status}`,
        created_at: now,
      }));
      if (historyRows.length > 0) {
        await supabase.from('application_status_history').insert(historyRows);
      }
    } catch (_) {}

    // 3. Dispatch notifications in bulk
    try {
      const isHired = status === 'hired';
      const notifTitle = isHired
        ? '🎉 Congratulations: You are HIRED!'
        : `Application Status: ${status.replace('_', ' ').toUpperCase()}`;

      const notifRows = authorizedApps.map((app) => ({
        user_id: app.candidate_id,
        title: notifTitle,
        message: `Your application for "${app.jobs?.title || 'the role'}" at ${app.jobs?.company || 'the company'} was updated to "${status.replace('_', ' ')}"${recruiter_notes ? `: ${recruiter_notes}` : '.'}`,
        type: 'application_status',
        application_id: app.id,
        job_id: app.job_id,
        created_at: now,
      }));
      if (notifRows.length > 0) {
        await supabase.from('notifications').insert(notifRows);
      }
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Successfully updated ${authorizedIds.length} candidate applications to ${status}.`,
      updatedCount: authorizedIds.length,
      data: updated,
    });
  } catch (error) {
    console.error('Bulk update status error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to bulk update application statuses.',
      error: error.message,
    });
  }
};

