import express from 'express';
import {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getRecruiterJobs,
  saveJob,
  unsaveJob,
  getMySavedJobs,
  inviteCandidateToApply,
} from '../controllers/jobController.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Recruiter: Invite candidate to apply for a role
router.post('/invite-candidate', requireAuth, requireRole('recruiter'), inviteCandidateToApply);

// Public / Authenticated: view jobs
router.get('/', optionalAuth, getAllJobs);

// Candidate: get saved jobs
router.get('/saved/my-saved', requireAuth, requireRole(['candidate', 'seeker']), getMySavedJobs);

// Recruiter: get own jobs
router.get('/recruiter/my-jobs', requireAuth, requireRole('recruiter'), getRecruiterJobs);

// Public / Authenticated: get job by ID
router.get('/:id', optionalAuth, getJobById);

// Recruiter only: post new job, edit job, delete job
router.post('/', requireAuth, requireRole('recruiter'), createJob);
router.put('/:id', requireAuth, requireRole('recruiter'), updateJob);
router.delete('/:id', requireAuth, requireRole('recruiter'), deleteJob);

// Candidate: bookmark / save job
router.post('/:jobId/save', requireAuth, requireRole(['candidate', 'seeker']), saveJob);
router.delete('/:jobId/save', requireAuth, requireRole(['candidate', 'seeker']), unsaveJob);

export default router;
