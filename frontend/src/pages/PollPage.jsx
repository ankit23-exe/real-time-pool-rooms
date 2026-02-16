import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PollResults from '../components/PollResults';
import { getPoll, vote, getStreamUrl } from '../utils/api';
import { getDeviceId } from '../utils/generateDeviceId';

const VOTED_POLLS_KEY = 'voted_polls';

const PollPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [voting, setVoting] = useState(false);
  const [eventSource, setEventSource] = useState(null);

  // Check if user has already voted (from localStorage)
  useEffect(() => {
    const votedPolls = JSON.parse(localStorage.getItem(VOTED_POLLS_KEY) || '{}');
    if (votedPolls[id]) {
      setHasVoted(true);
      setSelectedOption(votedPolls[id]);
    }
  }, [id]);

  // Load initial poll data
  useEffect(() => {
    const loadPoll = async () => {
      try {
        setLoading(true);
        const response = await getPoll(id);
        setPoll(response.poll);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load poll');
        console.error('Load poll error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadPoll();
  }, [id]);

  // Set up SSE connection for real-time updates
  useEffect(() => {
    if (!poll) return;

    const streamUrl = getStreamUrl(id);
    const es = new EventSource(streamUrl);

    es.onmessage = (event) => {
      try {
        const updatedPoll = JSON.parse(event.data);
        setPoll(updatedPoll);
      } catch (err) {
        console.error('Error parsing SSE data:', err);
      }
    };

    es.onerror = (err) => {
      console.error('SSE error:', err);
      // EventSource will automatically try to reconnect
    };

    setEventSource(es);

    // Cleanup on unmount
    return () => {
      es.close();
    };
  }, [poll?.id, id]);

  const handleVote = async (optionId) => {
    if (voting || hasVoted) return;

    setVoting(true);

    try {
      const deviceId = getDeviceId();
      await vote(id, optionId, deviceId);

      // Mark as voted in localStorage
      const votedPolls = JSON.parse(localStorage.getItem(VOTED_POLLS_KEY) || '{}');
      votedPolls[id] = optionId;
      localStorage.setItem(VOTED_POLLS_KEY, JSON.stringify(votedPolls));

      setHasVoted(true);
      setSelectedOption(optionId);
      setError(null);
    } catch (err) {
      const errorData = err.response?.data;
      
      if (errorData?.code === 'ALREADY_VOTED') {
        setHasVoted(true);
        setError('You have already voted in this poll');
      } else if (errorData?.code === 'IP_LIMIT_EXCEEDED') {
        setError(errorData.error);
      } else {
        setError(errorData?.error || 'Failed to record vote');
      }
      
      console.error('Vote error:', err);
    } finally {
      setVoting(false);
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: poll.question,
        text: 'Vote in this poll!',
        url: url,
      });
    } else {
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-900 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-gray-600 font-medium text-lg">Loading poll...</p>
        </div>
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border-4 border-gray-900 p-8 shadow-xl max-w-md w-full text-center">
          <div className="inline-block bg-red-500 text-white px-6 py-3 rounded-xl font-bold text-lg mb-4">
            Error
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Something went wrong</h2>
          <p className="text-red-600 mb-6 font-medium">{error}</p>
          <button onClick={() => navigate('/')} className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl border-4 border-gray-900 p-8 shadow-xl">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate('/')}
              className="text-gray-900 hover:text-gray-700 text-sm font-bold"
            >
              ← Home
            </button>
            <button
              onClick={handleShare}
              className="text-gray-900 hover:text-gray-700 text-sm font-bold"
            >
              Share
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border-2 border-red-500 text-red-700 p-4 rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Poll Results */}
          {poll && (
            <PollResults
              poll={poll}
              hasVoted={hasVoted}
              onVote={handleVote}
              selectedOption={selectedOption}
            />
          )}

          {/* Connection status */}
          <div className="mt-6 pt-6 border-t-2 border-gray-200 text-center text-sm text-gray-500">
            {eventSource && eventSource.readyState === EventSource.OPEN && (
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="inline-block w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                Live updates active
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PollPage;
