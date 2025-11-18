import express from 'express';
import {
  getUserTransactions,
  getTransactionSummary
} from '../controllers/transactionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/', getUserTransactions);
router.get('/summary', getTransactionSummary);

export default router;


