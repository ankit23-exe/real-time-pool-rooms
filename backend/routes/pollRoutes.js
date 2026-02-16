import express from 'express';
import { 
  createPoll, 
  getPoll, 
  streamPoll, 
  closePoll, 
  verifyAdmin 
} from '../controllers/pollController.js';
import { vote } from '../controllers/voteController.js';

const router = express.Router();

// Poll routes
router.post('/polls', createPoll);
router.get('/polls/:id', getPoll);
router.get('/polls/:id/stream', streamPoll);
router.post('/polls/:id/close', closePoll);
router.post('/polls/:id/verify-admin', verifyAdmin);

// Vote route
router.post('/polls/:id/vote', vote);

export default router;
