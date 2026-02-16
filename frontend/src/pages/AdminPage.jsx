import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import PollResults from '../components/PollResults';
import { verifyAdmin, closePoll, getStreamUrl } from '../utils/api';

const AdminPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const adminToken = searchParams.get('token');
  
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [closing, setClosing] = useState(false);
  const [eventSource, setEventSource] = useState(null);

  // Verify admin token and load poll
  useEffect(() => {
    if (!adminToken) {
      setError('Admin token is missing');
      setLoading(false);
      return;
    }

    const verifyAndLoad = async () => {
      try {
        setLoading(true);
        const response = await verifyAdmin(id, adminToken);
        setPoll(response.poll);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.error || 'Invalid admin token');
        console.error('Verify admin error:', err);
      } finally {
        setLoading(false);
      }
    };

    verifyAndLoad();
  }, [id, adminToken]);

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
    };

    setEventSource(es);

    return () => {
      es.close();
    };
  }, [poll?.id, id]);

  const handleClosePoll = async () => {
    if (closing || poll.isClosed) return;

    const confirmed = window.confirm(
      'Are you sure you want to close this poll? This action cannot be undone.'
    );

    if (!confirmed) return;

    setClosing(true);

    try {
      await closePoll(id, adminToken);
      // Poll will be updated via SSE
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to close poll');
      console.error('Close poll error:', err);
    } finally {
      setClosing(false);
    }
  };

  const handleCopyPublicLink = () => {
    const publicUrl = `${window.location.origin}/poll/${id}`;
    navigator.clipboard.writeText(publicUrl);
    alert('Public link copied to clipboard!');
  };

  const handleCopyAdminLink = () => {
    const adminUrl = window.location.href;
    navigator.clipboard.writeText(adminUrl);
    alert('Admin link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-900 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-gray-600 font-medium text-lg">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border-4 border-gray-900 p-8 shadow-xl max-w-md w-full text-center">
          <div className="inline-block bg-red-500 text-white px-6 py-3 rounded-xl font-bold text-lg mb-4">
            Access Denied
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Unauthorized</h2>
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
          {/* Admin Header */}
          <div className="bg-yellow-100 border-2 border-yellow-400 rounded-xl p-5 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center font-bold text-gray-900">A</div>
              <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <p className="text-gray-700 text-sm font-medium">
              You have admin access to this poll. You can view results and close the poll.
            </p>
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate('/')}
              className="text-gray-900 hover:text-gray-700 text-sm font-bold"
            >
              ← Home
            </button>
            <div className="flex gap-2">
              <button
                onClick={handleCopyPublicLink}
                className="text-gray-900 hover:text-gray-700 text-sm font-bold"
              >
                Copy Public Link
              </button>
              <button
                onClick={handleCopyAdminLink}
                className="text-gray-900 hover:text-gray-700 text-sm font-bold"
              >
                Copy Admin Link
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border-2 border-red-500 text-red-700 p-4 rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Poll Results */}
          {poll && (
            <>
              <PollResults poll={poll} hasVoted={true} />

              {/* Admin Actions */}
              {!poll.isClosed && (
                <div className="mt-6 pt-6 border-t-2 border-gray-200">
                  <button
                    onClick={handleClosePoll}
                    disabled={closing}
                    className="w-full bg-red-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {closing ? 'Closing...' : 'Close Poll'}
                  </button>
                  <p className="text-gray-500 text-sm text-center mt-3 font-medium">
                    Closing the poll will prevent any new votes
                  </p>
                </div>
              )}

              {poll.isClosed && (
                <div className="mt-6 pt-6 border-t-2 border-gray-200 text-center">
                  <p className="text-green-700 font-bold bg-green-100 p-4 rounded-xl border-2 border-green-500">
                    This poll has been closed
                  </p>
                </div>
              )}
            </>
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

export default AdminPage;
