import Poll from '../models/Poll.js';
import { hashValue } from '../utils/hash.js';
import { generateToken } from '../utils/generateToken.js';
import sseManager from '../utils/sseManager.js';

/**
 * Create a new poll
 * POST /api/polls
 */
export const createPoll = async (req, res) => {
  try {
    const { question, options, expiresAt } = req.body;

    // Validation
    if (!question || question.trim() === '') {
      return res.status(400).json({ error: 'Question is required' });
    }

    if (!options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ error: 'At least 2 options are required' });
    }

    // Validate each option
    const validOptions = options
      .map(opt => typeof opt === 'string' ? opt.trim() : opt?.text?.trim())
      .filter(opt => opt && opt.length > 0);

    if (validOptions.length < 2) {
      return res.status(400).json({ error: 'At least 2 valid options are required' });
    }

    // Generate admin token
    const adminToken = generateToken(32);
    const adminTokenHash = hashValue(adminToken);

    // Create poll
    const poll = new Poll({
      question: question.trim(),
      options: validOptions.map(text => ({ text, votes: 0 })),
      adminTokenHash,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    await poll.save();

    // Generate URLs
    const baseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const publicUrl = `${baseUrl}/poll/${poll._id}`;
    const adminUrl = `${baseUrl}/admin/${poll._id}?token=${adminToken}`;

    res.status(201).json({
      success: true,
      pollId: poll._id,
      publicUrl,
      adminUrl,
      adminToken,
      poll: {
        id: poll._id,
        question: poll.question,
        options: poll.options,
        createdAt: poll.createdAt,
        expiresAt: poll.expiresAt
      }
    });
  } catch (error) {
    console.error('Error creating poll:', error);
    res.status(500).json({ error: 'Failed to create poll' });
  }
};

/**
 * Get poll by ID
 * GET /api/polls/:id
 */
export const getPoll = async (req, res) => {
  try {
    const { id } = req.params;

    const poll = await Poll.findById(id);

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Check if expired and auto-close
    if (poll.isExpired() && !poll.isClosed) {
      poll.isClosed = true;
      await poll.save();
    }

    res.json({
      success: true,
      poll: {
        id: poll._id,
        question: poll.question,
        options: poll.options,
        totalVotes: poll.getTotalVotes(),
        isClosed: poll.isClosed,
        isExpired: poll.isExpired(),
        expiresAt: poll.expiresAt,
        createdAt: poll.createdAt
      }
    });
  } catch (error) {
    console.error('Error getting poll:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid poll ID' });
    }
    
    res.status(500).json({ error: 'Failed to get poll' });
  }
};

/**
 * SSE endpoint for real-time updates
 * GET /api/polls/:id/stream
 */
export const streamPoll = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate poll exists
    const poll = await Poll.findById(id);
    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering in nginx

    // Send initial data
    res.write(`data: ${JSON.stringify({
      id: poll._id,
      question: poll.question,
      options: poll.options,
      totalVotes: poll.getTotalVotes(),
      isClosed: poll.isClosed,
      isExpired: poll.isExpired(),
      expiresAt: poll.expiresAt
    })}\n\n`);

    // Register client
    sseManager.addClient(id, res);

    // Keep connection alive with heartbeat
    const heartbeat = setInterval(() => {
      res.write(':heartbeat\n\n');
    }, 30000); // Every 30 seconds

    // Clean up on disconnect
    req.on('close', () => {
      clearInterval(heartbeat);
      sseManager.removeClient(id, res);
    });

  } catch (error) {
    console.error('Error in SSE stream:', error);
    
    if (!res.headersSent) {
      if (error.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid poll ID' });
      }
      res.status(500).json({ error: 'Failed to establish stream' });
    }
  }
};

/**
 * Close a poll (admin only)
 * POST /api/polls/:id/close
 */
export const closePoll = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminToken } = req.body;

    if (!adminToken) {
      return res.status(400).json({ error: 'Admin token is required' });
    }

    const poll = await Poll.findById(id);

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Verify admin token
    const tokenHash = hashValue(adminToken);
    if (tokenHash !== poll.adminTokenHash) {
      return res.status(403).json({ error: 'Invalid admin token' });
    }

    if (poll.isClosed) {
      return res.status(400).json({ error: 'Poll is already closed' });
    }

    // Close poll
    poll.isClosed = true;
    await poll.save();

    // Broadcast update via SSE
    sseManager.broadcast(id, {
      id: poll._id,
      question: poll.question,
      options: poll.options,
      totalVotes: poll.getTotalVotes(),
      isClosed: poll.isClosed,
      isExpired: poll.isExpired(),
      expiresAt: poll.expiresAt
    });

    res.json({
      success: true,
      message: 'Poll closed successfully',
      poll: {
        id: poll._id,
        isClosed: poll.isClosed
      }
    });
  } catch (error) {
    console.error('Error closing poll:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid poll ID' });
    }
    
    res.status(500).json({ error: 'Failed to close poll' });
  }
};

/**
 * Verify admin token
 * POST /api/polls/:id/verify-admin
 */
export const verifyAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminToken } = req.body;

    if (!adminToken) {
      return res.status(400).json({ error: 'Admin token is required' });
    }

    const poll = await Poll.findById(id);

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Verify admin token
    const tokenHash = hashValue(adminToken);
    const isValid = tokenHash === poll.adminTokenHash;

    if (!isValid) {
      return res.status(403).json({ error: 'Invalid admin token' });
    }

    res.json({
      success: true,
      valid: true,
      poll: {
        id: poll._id,
        question: poll.question,
        options: poll.options,
        totalVotes: poll.getTotalVotes(),
        isClosed: poll.isClosed,
        isExpired: poll.isExpired(),
        expiresAt: poll.expiresAt,
        createdAt: poll.createdAt
      }
    });
  } catch (error) {
    console.error('Error verifying admin:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid poll ID' });
    }
    
    res.status(500).json({ error: 'Failed to verify admin token' });
  }
};
