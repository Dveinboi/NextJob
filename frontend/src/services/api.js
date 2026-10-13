import { supabase } from '../supabaseClient';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = async (isMultipart = false) => {
  const headers = {};
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }

  const activeRole = localStorage.getItem('active_role');
  if (activeRole) {
    headers['x-active-role'] = activeRole;
  }

  // Get live Supabase access token
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
      return headers;
    }
  } catch (e) {}

  // Fallback: check localStorage for Supabase token
  const sbKey = Object.keys(localStorage).find((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
  if (sbKey) {
    try {
      const sessionData = JSON.parse(localStorage.getItem(sbKey));
      if (sessionData?.access_token) {
        headers['Authorization'] = `Bearer ${sessionData.access_token}`;
        return headers;
      }
    } catch (e) {}
  }

  return headers;
};

export const api = {
  // Jobs
  async getJobs(params = {}) {
    const query = new URLSearchParams(params).toString();
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs?${query}`, { headers });
    return res.json();
  },

  async getJobById(id) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/${id}`, { headers });
    return res.json();
  },

  async createJob(payload) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async getRecruiterJobs() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/recruiter/my-jobs`, { headers });
    return res.json();
  },

  async updateJob(id, payload) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteJob(id) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/${id}`, {
      method: 'DELETE',
      headers,
    });
    return res.json();
  },

  async saveJob(jobId) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/${jobId}/save`, {
      method: 'POST',
      headers,
    });
    return res.json();
  },

  async unsaveJob(jobId) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/${jobId}/save`, {
      method: 'DELETE',
      headers,
    });
    return res.json();
  },

  async getMySavedJobs() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/saved/my-saved`, { headers });
    return res.json();
  },

  // Applications
  async applyToJob(jobId, coverNote = '') {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/applications/apply`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ job_id: jobId, cover_note: coverNote }),
    });
    return res.json();
  },

  async getMyApplications() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/applications/my-applications`, { headers });
    return res.json();
  },

  async getJobApplicants(jobId) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/applications/job/${jobId}`, { headers });
    return res.json();
  },

  async updateApplicationStatus(id, status, notes = '') {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/applications/${id}/status`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status, recruiter_notes: notes }),
    });
    return res.json();
  },

  async bulkUpdateApplicationStatus(applicationIds, status, notes = '') {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/applications/bulk/status`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ application_ids: applicationIds, status, recruiter_notes: notes }),
    });
    return res.json();
  },

  async getApplicationResumeSignedUrl(id) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/applications/${id}/resume`, { headers });
    return res.json();
  },

  // Analytics for Recruiter
  async getRecruiterAnalytics() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/analytics/recruiter`, { headers });
    return res.json();
  },

  // Profile & Resume
  async getMyProfile() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/profiles/me`, { headers });
    return res.json();
  },

  async updateProfile(payload) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/profiles/me`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async uploadResume(file) {
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const headers = await getHeaders(true);
      const res = await fetch(`${API_BASE}/profiles/upload-resume`, {
        method: 'POST',
        headers,
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        return {
          ...data,
          data: data.data || {
            resume_name: file.name,
            resume_file_name: file.name,
            resume_url: data.resume_url,
          },
        };
      }
    } catch (apiErr) {
      console.warn('Backend upload API error, attempting direct Supabase fallback:', apiErr);
    }

    // Direct Supabase fallback
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const storagePath = `${user.id}/resume.pdf`;
        const { error: upErr } = await supabase.storage
          .from('resumes')
          .upload(storagePath, file, { contentType: 'application/pdf', upsert: true });
        if (upErr) throw upErr;

        const { data: signedData } = await supabase.storage
          .from('resumes')
          .createSignedUrl(storagePath, 900);

        const now = new Date().toISOString();
        await supabase
          .from('seeker_profiles')
          .update({
            resume_storage_path: storagePath,
            resume_file_name: file.name,
            resume_name: file.name,
            updated_at: now,
          })
          .eq('id', user.id);

        const { data: updatedProfile } = await supabase
          .from('profiles')
          .update({
            resume_storage_path: storagePath,
            resume_file_name: file.name,
            resume_name: file.name,
            resume_uploaded_at: now,
            updated_at: now,
          })
          .eq('id', user.id)
          .select()
          .maybeSingle();

        return {
          success: true,
          message: 'Resume uploaded successfully!',
          data: updatedProfile || {
            resume_name: file.name,
            resume_file_name: file.name,
            resume_url: signedData?.signedUrl,
          },
          resume_url: signedData?.signedUrl,
          resume_name: file.name,
        };
      }
    } catch (fallbackErr) {
      console.error('Direct upload fallback failed:', fallbackErr);
    }

    return { success: false, message: 'Failed to upload resume. Please check file format and connection.' };
  },

  async getResumeSignedUrl() {
    try {
      const headers = await getHeaders();
      const res = await fetch(`${API_BASE}/profiles/me`, { headers });
      const data = await res.json();
      if (data.success && data.data?.resume_url) {
        return { success: true, data: { signedUrl: data.data.resume_url } };
      }
    } catch (e) {}

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const storagePath = `${user.id}/resume.pdf`;
        const { data: signedData } = await supabase.storage
          .from('resumes')
          .createSignedUrl(storagePath, 900);
        if (signedData?.signedUrl) {
          return { success: true, data: { signedUrl: signedData.signedUrl } };
        }
      }
    } catch (e) {}

    return { success: false, message: 'No resume found.' };
  },

  async deleteResume() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/profiles/resume`, {
      method: 'DELETE',
      headers,
    });
    return res.json();
  },

  // Notifications
  async getNotifications() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/notifications`, { headers });
    return res.json();
  },

  async markNotificationRead(id) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PATCH',
      headers,
    });
    return res.json();
  },

  async markNotificationsRead() {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/notifications/mark-all-read`, {
      method: 'PATCH',
      headers,
    });
    return res.json();
  },

  // Talent & Candidate Search (Recruiter Portal)
  async searchCandidates(params = {}) {
    const query = new URLSearchParams(params).toString();
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/profiles/candidates?${query}`, { headers });
    return res.json();
  },

  // Recruiter & Companies Directory (Seeker Portal)
  async getRecruitersDirectory(params = {}) {
    const query = new URLSearchParams(params).toString();
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/profiles/recruiters?${query}`, { headers });
    return res.json();
  },

  // Invite Candidate to Apply (Recruiter Portal)
  async inviteCandidate(payload) {
    const headers = await getHeaders();
    const res = await fetch(`${API_BASE}/jobs/invite-candidate`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  // AI Resume vs Job Description Analyzer
  async analyzeResumeVsJob(payload, isMultipart = false) {
    const headers = await getHeaders(isMultipart);
    const options = {
      method: 'POST',
      headers,
      body: isMultipart ? payload : JSON.stringify(payload),
    };
    const res = await fetch(`${API_BASE}/ai/analyze-resume-vs-job`, options);
    return res.json();
  },
};
