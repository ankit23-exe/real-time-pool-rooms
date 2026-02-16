import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PollForm from '../components/PollForm';
import { createPoll } from '../utils/api';

const CreatePoll = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (pollData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await createPoll(pollData);
      setResult(response);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create poll');
      console.error('Create poll error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = (url) => {
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
  };

  if (result) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border-4 border-gray-900 p-8 shadow-xl max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className="inline-block bg-green-500 text-white px-6 py-3 rounded-xl font-bold text-lg mb-4">
              Success!
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Poll Created Successfully
            </h2>
            <p className="text-gray-600 text-lg">
              Share the links below to start collecting votes
            </p>
          </div>

          {/* Public Link */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Public Voting Link
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={result.publicUrl}
                readOnly
                className="flex-1 px-4 py-3 border-2 border-gray-900 rounded-xl bg-gray-50 text-sm"
              />
              <button
                onClick={() => handleCopyLink(result.publicUrl)}
                className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all whitespace-nowrap"
              >
                Copy
              </button>
            </div>
          </div>

          {/* Admin Link */}
          <div className="mb-6 bg-yellow-50 p-6 rounded-xl border-2 border-yellow-400">
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Admin Link (Keep this private!)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={result.adminUrl}
                readOnly
                className="flex-1 px-4 py-3 border-2 border-gray-900 rounded-xl bg-white text-sm"
              />
              <button
                onClick={() => handleCopyLink(result.adminUrl)}
                className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all whitespace-nowrap"
              >
                Copy
              </button>
            </div>
            <p className="text-gray-700 text-sm mt-3 font-medium">
              Warning: This link allows closing the poll. Don't share it publicly!
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/poll/${result.pollId}`)}
              className="flex-1 bg-gray-900 text-white py-3 px-6 rounded-xl font-semibold hover:bg-gray-800 transition-all"
            >
              View Poll
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 bg-white text-gray-900 py-3 px-6 rounded-xl border-2 border-gray-900 font-semibold hover:bg-gray-50 transition-all"
            >
              Create Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border-4 border-gray-900 p-8 shadow-xl">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/')}
              className="text-gray-900 hover:text-gray-700 text-sm font-bold mb-6 inline-block"
            >
              ← Back to Home
            </button>
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              Create a <span className="bg-blue-500 text-white px-3 py-1 rounded-lg">New Poll</span>
            </h1>
            <p className="text-gray-600 text-lg">
              Fill in the details below to create your real-time poll
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border-2 border-red-500 text-red-700 p-4 rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Form */}
          <PollForm onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
};

export default CreatePoll;
