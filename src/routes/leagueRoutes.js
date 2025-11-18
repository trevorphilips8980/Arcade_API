import express from 'express';
import {
  getLeagueLeaderboard,
  addLeaguePoints,
  resetSeason,
  getUserLeague
} from '../controllers/leagueController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/user/current', protect, getUserLeague);
router.get('/:leagueId/leaderboard', getLeagueLeaderboard);
router.post('/add-points', addLeaguePoints);
router.post('/season/reset', resetSeason);

export default router;


