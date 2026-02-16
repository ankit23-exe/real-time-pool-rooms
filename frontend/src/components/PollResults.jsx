import React from 'react';

const PollResults = ({ poll, hasVoted = false, onVote = null, selectedOption = null }) => {
  const totalVotes = poll.totalVotes || 0;

  const getPercentage = (votes) => {
    if (totalVotes === 0) return 0;
    return Math.round((votes / totalVotes) * 100);
  };

  const isActive = !poll.isClosed && !poll.isExpired;

  return (
    <div className="space-y-6">
      {/* Question */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">{poll.question}</h2>
        <p className="text-gray-600 text-base font-medium">
          Total votes: <span className="font-bold text-gray-900">{totalVotes}</span>
        </p>
      </div>

      {/* Status badges */}
      <div className="flex gap-2 flex-wrap">
        {poll.isClosed && (
          <span className="px-4 py-2 bg-red-500 text-white text-sm font-bold rounded-lg">
            Closed
          </span>
        )}
        {poll.isExpired && (
          <span className="px-4 py-2 bg-yellow-500 text-white text-sm font-bold rounded-lg">
            Expired
          </span>
        )}
        {isActive && (
          <span className="px-4 py-2 bg-green-500 text-white text-sm font-bold rounded-lg">
            Active
          </span>
        )}
      </div>

      {/* Options */}
      <div className="space-y-4">
        {poll.options.map((option) => {
          const percentage = getPercentage(option.votes);
          const isSelected = selectedOption === option._id;

          return (
            <div key={option._id} className="relative">
              {/* Voting button (if active and not voted) */}
              {isActive && !hasVoted && onVote && (
                <button
                  onClick={() => onVote(option._id)}
                  className="w-full text-left p-4 border-2 border-gray-900 rounded-xl hover:bg-gray-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-900"
                >
                  {option.text}
                </button>
              )}

              {/* Results view */}
              {(hasVoted || !isActive) && (
                <div className="p-4 border-2 border-gray-900 rounded-xl overflow-hidden relative">
                  {/* Progress bar background */}
                  <div
                    className={`absolute inset-0 transition-all duration-500 ${
                      isSelected ? 'bg-pink-300' : 'bg-gray-200'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                  
                  {/* Content */}
                  <div className="relative z-10 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{option.text}</span>
                      {isSelected && (
                        <span className="bg-pink-500 text-white px-3 py-1 rounded-lg text-xs font-bold">Your vote</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-gray-700 text-sm font-medium">{option.votes} votes</span>
                      <span className="font-bold text-gray-900 min-w-[3rem] text-right text-lg">
                        {percentage}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info messages */}
      {hasVoted && isActive && (
        <p className="text-center text-green-700 text-sm font-bold bg-green-100 p-4 rounded-xl border-2 border-green-500">
          Your vote has been recorded. Results update in real-time.
        </p>
      )}

      {poll.isClosed && (
        <p className="text-center text-red-700 text-sm font-bold bg-red-100 p-4 rounded-xl border-2 border-red-500">
          This poll has been closed by the admin.
        </p>
      )}

      {poll.isExpired && !poll.isClosed && (
        <p className="text-center text-yellow-700 text-sm font-bold bg-yellow-100 p-4 rounded-xl border-2 border-yellow-500">
          This poll has expired.
        </p>
      )}

      {/* Expiry time */}
      {poll.expiresAt && !poll.isExpired && (
        <p className="text-center text-gray-600 text-sm font-medium">
          Expires: {new Date(poll.expiresAt).toLocaleString()}
        </p>
      )}
    </div>
  );
};

export default PollResults;
