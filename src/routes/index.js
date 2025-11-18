import express from 'express';
import authRoutes from './authRoutes.js';
import gameRoutes from './gameRoutes.js';
import tournamentRoutes from './tournamentRoutes.js';
import leagueRoutes from './leagueRoutes.js';
import matchRoutes from './matchRoutes.js';
import transactionRoutes from './transactionRoutes.js';

const router = express.Router();

// API routes
router.use('/auth', authRoutes);
router.use('/games', gameRoutes);
router.use('/tournaments', tournamentRoutes);
router.use('/league', leagueRoutes);
router.use('/matches', matchRoutes);
router.use('/transactions', transactionRoutes);

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running'
  });
});

export default router;

