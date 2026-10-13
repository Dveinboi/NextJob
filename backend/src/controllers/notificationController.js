import { supabase, isSupabaseConfigured } from '../config/supabase.js';

export const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const activeRoleHeader = (req.headers['x-active-role'] || req.user.role || 'candidate').toLowerCase();
    const isRecruiter = activeRoleHeader === 'recruiter';

    if (!isRecruiter) {
      // CANDIDATE PORTAL: Dynamically sync job notifications matching candidate skills
      try {
        let candidate = null;
        const { data: seeker } = await supabase
          .from('seeker_profiles')
          .select('id, name, skills, experience_level, desired_role')
          .eq('id', userId)
          .maybeSingle();

        if (seeker) {
          candidate = seeker;
        } else {
          const { data: prof } = await supabase
            .from('profiles')
            .select('id, name, skills, experience_level, desired_role')
            .eq('id', userId)
            .maybeSingle();
          candidate = prof;
        }

        if (candidate?.skills && Array.isArray(candidate.skills) && candidate.skills.length > 0) {
          const candidateSkills = candidate.skills.map((s) => s.toLowerCase().trim()).filter(Boolean);
          const { data: publishedJobs } = await supabase
            .from('jobs')
            .select('id, title, company, location, required_skills, experience_level, salary_min, salary_max')
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .limit(20);

          if (publishedJobs && publishedJobs.length > 0) {
            const { data: existingNotifs } = await supabase
              .from('notifications')
              .select('job_id')
              .eq('user_id', userId)
              .eq('type', 'job_match');

            const notifiedJobIds = new Set((existingNotifs || []).map((n) => n.job_id).filter(Boolean));
            const newAlerts = [];

            for (const job of publishedJobs) {
              if (notifiedJobIds.has(job.id)) continue;

              const jobSkills = (job.required_skills || []).map((s) => s.toLowerCase().trim());
              const matchedSkills = candidateSkills.filter((cs) =>
                jobSkills.some((js) => js.includes(cs) || cs.includes(js))
              );

              if (matchedSkills.length > 0) {
                const matchedStr = matchedSkills.slice(0, 3).map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(', ');
                newAlerts.push({
                  user_id: userId,
                  title: `New Job Match: ${job.title}`,
                  message: `${job.company} is hiring for "${job.title}" (${job.location || 'Remote'}) matching your skills in ${matchedStr}!`,
                  type: 'job_match',
                  job_id: job.id,
                  is_read: false,
                  created_at: new Date().toISOString(),
                });
              }
            }

            if (newAlerts.length > 0) {
              await supabase.from('notifications').insert(newAlerts);
            }
          }
        }
      } catch (syncErr) {
        console.warn('Failed to dynamically sync job notifications:', syncErr);
      }

      // Candidate notifications filter
      const candidateTypes = ['job_match', 'shortlisted', 'application_status', 'offer', 'application_update', 'new_job'];
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .in('type', candidateTypes)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return res.status(200).json({ success: true, data: data || [] });

    } else {
      // RECRUITER PORTAL: Dynamically sync candidate matches suitable according to skills
      try {
        const { data: recruiterJobs } = await supabase
          .from('jobs')
          .select('id, title, required_skills')
          .eq('recruiter_id', userId)
          .eq('status', 'published');

        if (recruiterJobs && recruiterJobs.length > 0) {
          const { data: allSeekers } = await supabase
            .from('seeker_profiles')
            .select('id, name, headline, skills')
            .limit(30);

          if (allSeekers && allSeekers.length > 0) {
            const { data: existingRecruiterNotifs } = await supabase
              .from('notifications')
              .select('job_id, message')
              .eq('user_id', userId)
              .eq('type', 'candidate_match');

            const notifiedSignatures = new Set(
              (existingRecruiterNotifs || []).map((n) => `${n.job_id}:${n.message}`)
            );
            const newCandidateAlerts = [];

            for (const rJob of recruiterJobs) {
              const jobSkills = (Array.isArray(rJob.required_skills) ? rJob.required_skills : (rJob.required_skills || '').split(','))
                .map((s) => s.toLowerCase().trim())
                .filter(Boolean);

              for (const seeker of allSeekers) {
                if (seeker.id === userId) continue;
                const seekerSkills = (seeker.skills || []).map((s) => s.toLowerCase().trim()).filter(Boolean);
                const matched = seekerSkills.filter((sk) => jobSkills.some((jk) => jk.includes(sk) || sk.includes(jk)));

                if (matched.length >= 2) {
                  const signature = `${rJob.id}:${seeker.name}`;
                  if (!notifiedSignatures.has(signature)) {
                    newCandidateAlerts.push({
                      user_id: userId,
                      title: `Suitable Candidate: ${seeker.name}`,
                      message: `${seeker.name} (${seeker.headline || 'Candidate'}) matches key skills for your opening "${rJob.title}".`,
                      type: 'candidate_match',
                      job_id: rJob.id,
                      is_read: false,
                      created_at: new Date().toISOString(),
                    });
                    notifiedSignatures.add(signature);
                  }
                }
              }
            }

            if (newCandidateAlerts.length > 0) {
              await supabase.from('notifications').insert(newCandidateAlerts);
            }
          }
        }
      } catch (recruiterSyncErr) {
        console.warn('Failed to sync recruiter candidate notifications:', recruiterSyncErr);
      }

      // Recruiter notifications filter
      const recruiterTypes = ['new_application', 'applicant_applied', 'candidate_match', 'recruiter_alert'];
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .in('type', recruiterTypes)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return res.status(200).json({ success: true, data: data || [] });
    }
  } catch (error) {
    console.error('Get notifications error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications.',
      error: error.message,
    });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    return res.status(200).json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    console.error('Mark read error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update notification.',
      error: error.message,
    });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId);

    if (error) throw error;

    return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('Mark all read error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update notifications.',
      error: error.message,
    });
  }
};
