import express from 'express';
import { ChatController } from '../controllers/chat.controller';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Protected routes - require authentication
router.use(authenticateToken);

router.post('/parse', ChatController.parseExpense);

export default router;
