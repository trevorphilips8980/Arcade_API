import express from 'express';
import {
  getAllGames,
  getGameById,
  createGame
} from '../controllers/gameController.js';

const router = express.Router();

router.get('/', getAllGames);
router.get('/:id', getGameById);
router.post('/', createGame); // Add admin middleware if needed

export default router;


