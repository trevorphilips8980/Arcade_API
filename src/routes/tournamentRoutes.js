import express from 'express';
import {
  createTournament,
  joinTournament,
  getMatchmakingStatus,
  submitScore,
  getTournamentResults,
  getAvailableTournaments
} from '../controllers/tournamentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/available', getAvailableTournaments);
router.post('/create', createTournament);
router.post('/:tournamentId/join', joinTournament);
router.get('/matchmaking/:tournamentId', getMatchmakingStatus);
router.post('/:tournamentId/submit-score', submitScore);
router.get('/:id/results', getTournamentResults);

export default router;


