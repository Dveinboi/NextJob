import { supabase, isSupabaseConfigured } from '../config/supabase.js';

export const getRecruiterAnalytics = async (req, res) => {
  try {
    const recruiter_id = req.user.id;

    // 1. Fetch all jobs posted by this recruiter
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id, title, category, vacancies, created_at')
      .eq('recruiter_id', recruiter_id);

    if (jobsError) throw jobsError;

    const jobIds = (jobs || []).map((j) => j.id);

    // 2. Fetch all applications for these jobs
    let applications = [];
    if (jobIds.length > 0) {
      const { data: apps, error: appsError } = await supabase
        .from('applications')
        .select('id, job_id, status, match_score, applied_at')
        .in('job_id', jobIds);

      if (appsError) throw appsError;
      applications = apps || [];
    }

    // Group 1: Role / Job breakdown (Bar Chart)
    const roleMap = {};
    (jobs || []).forEach((job) => {
      roleMap[job.id] = {
        roleTitle: job.title,
        category: job.category,
        applicantsCount: 0,
      };
    });

    applications.forEach((app) => {
      if (roleMap[app.job_id]) {
        roleMap[app.job_id].applicantsCount += 1;
      }
    });

    const roleBreakdown = Object.values(roleMap);

    // Group 2: Status distribution (Pie / Donut Chart)
    const statusCounts = {
      applied: 0,
      under_review: 0,
      shortlisted: 0,
      accepted: 0,
      rejected: 0,
    };

    applications.forEach((app) => {
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status] += 1;
      }
    });

    // Group 3: Application Trends timeline (Line / Area Chart)
    const dateMap = {};
    applications.forEach((app) => {
      const ts = app.applied_at;
      if (ts) {
        const dateKey = new Date(ts).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        dateMap[dateKey] = (dateMap[dateKey] || 0) + 1;
      }
    });

    const timelineData = Object.entries(dateMap).map(([date, count]) => ({
      date,
      applicants: count,
    }));

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalJobs: jobs ? jobs.length : 0,
          totalApplicants: applications.length,
          underReview: statusCounts.under_review,
          shortlisted: statusCounts.shortlisted,
          accepted: statusCounts.accepted,
        },
        roleBreakdown,
        statusCounts,
        timelineData,
      },
    });
  } catch (error) {
    console.error('Analytics Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve analytics data.',
      error: error.message,
    });
  }
};
