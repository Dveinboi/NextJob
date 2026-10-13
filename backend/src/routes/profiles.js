import express from 'express';
import multer from 'multer';
import {
  getMyProfile,
  updateProfile,
  uploadResume,
  deleteResume,
  searchCandidates,
  getRecruitersDirectory,
} from '../controllers/profileController.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB strict limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF resumes are supported!'), false);
    }
  },
});

const router = express.Router();

// Candidates directory (Search by headline/skills/query) - Recruiter & Talent discovery
router.get('/candidates', optionalAuth, searchCandidates);

// Recruiters & Companies directory (Search by company name & role) - Public / Candidates
router.get('/recruiters', optionalAuth, getRecruitersDirectory);

router.get('/me', requireAuth, getMyProfile);
router.put('/me', requireAuth, updateProfile);
router.post('/upload-resume', requireAuth, upload.single('resume'), uploadResume);
router.delete('/resume', requireAuth, deleteResume);

export default router;
