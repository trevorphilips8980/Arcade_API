import express from 'express';
import {
  createMatch,
  submitMatchScore,
  getMatchHistory
} from '../controllers/matchController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.post('/create', createMatch);
router.post('/:matchId/submit-score', submitMatchScore);
router.get('/history', getMatchHistory);

export default router;


