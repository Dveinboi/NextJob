import express from 'express';
import { getRecruiterAnalytics } from '../controllers/analyticsController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Recruiter: analytics graphs data (applicants per role, status breakdown, timeline)
router.get('/recruiter', requireAuth, requireRole('recruiter'), getRecruiterAnalytics);

export default router;
