import express from 'express';
import {
  applyToJob,
  getCandidateApplications,
  getJobApplicantsForRecruiter,
  updateApplicationStatus,
  bulkUpdateApplicationStatus,
  getApplicationResumeSignedUrl,
} from '../controllers/applicationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Candidate: apply with 1-click
router.post('/apply', requireAuth, requireRole(['candidate', 'seeker']), applyToJob);

// Candidate: get own application history & status tracking
router.get('/my-applications', requireAuth, requireRole(['candidate', 'seeker']), getCandidateApplications);

// Recruiter: get all candidates for a specific job
router.get('/job/:jobId', requireAuth, requireRole('recruiter'), getJobApplicantsForRecruiter);

// Recruiter: bulk update candidate status (supports Top 50, Top 100, custom selection)
router.patch('/bulk/status', requireAuth, requireRole('recruiter'), bulkUpdateApplicationStatus);
router.post('/bulk/status', requireAuth, requireRole('recruiter'), bulkUpdateApplicationStatus);

// Recruiter: update candidate status (triggers audit log & candidate notification)
router.patch('/:id/status', requireAuth, requireRole('recruiter'), updateApplicationStatus);

// Secure Signed Resume URL (Candidate owner OR Recruiter who posted the job)
router.get('/:id/resume', requireAuth, getApplicationResumeSignedUrl);

export default router;
