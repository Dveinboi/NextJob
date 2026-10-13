import express from 'express';
import multer from 'multer';
import { analyzeResumeVsJob } from '../controllers/aiController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Configure multer memory storage for file uploads up to 10MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

// POST /api/ai/analyze-resume-vs-job
router.post(
  '/analyze-resume-vs-job',
  optionalAuth,
  upload.single('resume'),
  analyzeResumeVsJob
);

export default router;
