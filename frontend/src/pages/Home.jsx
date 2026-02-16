import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [pollId, setPollId] = useState('');
  const navigate = useNavigate();

  const handleOpenPoll = (e) => {
    e.preventDefault();
    if (pollId.trim()) {
      navigate(`/poll/${pollId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4 leading-tight">
            Real-Time <span className="bg-pink-400 text-white px-3 py-1 rounded-lg">Poll Rooms</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-xl mx-auto">
            Create polls and see results update in real-time with live voting
          </p>
        </div>

        <div className="bg-white rounded-2xl border-4 border-gray-900 p-8 shadow-xl">
          <div className="space-y-4">
            {/* Create Poll Button */}
            <button
              onClick={() => navigate('/create')}
              className="w-full bg-gray-900 text-white text-lg font-semibold py-4 px-6 rounded-xl hover:bg-gray-800 transition-all transform hover:scale-[1.02] hover:shadow-lg"
            >
              Create New Poll
            </button>

            {/* Divider */}
            <div className="flex items-center gap-4 py-2">
              <div className="flex-1 border-t-2 border-gray-300" />
              <span className="text-gray-500 text-sm font-medium">or</span>
              <div className="flex-1 border-t-2 border-gray-300" />
            </div>

            {/* Open Existing Poll */}
            <form onSubmit={handleOpenPoll} className="space-y-3">
              <input
                type="text"
                value={pollId}
                onChange={(e) => setPollId(e.target.value)}
                placeholder="Enter Poll ID"
                className="w-full px-4 py-3 border-2 border-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
              />
              <button
                type="submit"
                className="w-full bg-white text-gray-900 text-lg font-semibold py-4 px-6 rounded-xl border-2 border-gray-900 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!pollId.trim()}
              >
                Open Poll
              </button>
            </form>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t-2 border-gray-200 text-center">
            <p className="text-gray-500 text-sm font-medium">
              Powered by Server-Sent Events
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
