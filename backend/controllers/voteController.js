import Poll from '../models/Poll.js';
import { hashValue } from '../utils/hash.js';
import { getClientIP } from '../utils/getClientIP.js';
import sseManager from '../utils/sseManager.js';

/**
 * Vote on a poll
 * POST /api/polls/:id/vote
 */
export const vote = async (req, res) => {
  try {
    const { id } = req.params;
    const { optionId, deviceId } = req.body;

    // Validation
    if (!optionId) {
      return res.status(400).json({ error: 'Option ID is required' });
    }

    if (!deviceId) {
      return res.status(400).json({ error: 'Device ID is required' });
    }

    // Get client IP
    const clientIP = getClientIP(req);
    const deviceIdHash = hashValue(deviceId);
    const ipHash = hashValue(clientIP);

    // Find poll
    const poll = await Poll.findById(id);

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Check if poll is closed
    if (poll.isClosed) {
      return res.status(400).json({ error: 'Poll is closed' });
    }

    // Check if poll is expired
    if (poll.isExpired()) {
      // Auto-close expired poll
      poll.isClosed = true;
      await poll.save();
      
      return res.status(400).json({ error: 'Poll has expired' });
    }

    // Check if option exists
    const option = poll.options.id(optionId);
    if (!option) {
      return res.status(400).json({ error: 'Invalid option ID' });
    }

    // Anti-abuse check 1: Device-based restriction (permanent per poll)
    const hasVotedWithDevice = poll.voters.some(
      voter => voter.deviceIdHash === deviceIdHash
    );

    if (hasVotedWithDevice) {
      return res.status(400).json({ 
        error: 'You have already voted in this poll',
        code: 'ALREADY_VOTED'
      });
    }

    // Anti-abuse check 2: IP-based rate limit (3 votes per minute)
    // Handled by express-rate-limit middleware in index.js
    // This allows multiple users on same network (college, office, family)

    // Perform atomic update
    const updatedPoll = await Poll.findOneAndUpdate(
      { 
        _id: id,
        'options._id': optionId
      },
      {
        $inc: { 'options.$.votes': 1 },
        $push: {
          voters: {
            deviceIdHash,
            ipHash,
            votedAt: new Date()
          }
        }
      },
      { 
        new: true,
        runValidators: true 
      }
    );

    if (!updatedPoll) {
      return res.status(500).json({ error: 'Failed to record vote' });
    }

    console.log(`✅ Vote recorded for poll ${id}, option ${optionId}`);

    // Broadcast update via SSE
    sseManager.broadcast(id, {
      id: updatedPoll._id,
      question: updatedPoll.question,
      options: updatedPoll.options,
      totalVotes: updatedPoll.getTotalVotes(),
      isClosed: updatedPoll.isClosed,
      isExpired: updatedPoll.isExpired(),
      expiresAt: updatedPoll.expiresAt
    });

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      poll: {
        id: updatedPoll._id,
        question: updatedPoll.question,
        options: updatedPoll.options,
        totalVotes: updatedPoll.getTotalVotes()
      }
    });
  } catch (error) {
    console.error('Error recording vote:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid poll or option ID' });
    }
    
    res.status(500).json({ error: 'Failed to record vote' });
  }
};
