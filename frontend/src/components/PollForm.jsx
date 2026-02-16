import React, { useState } from 'react';

const PollForm = ({ onSubmit, isLoading }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [expiresAt, setExpiresAt] = useState('');
  const [errors, setErrors] = useState({});

  const handleAddOption = () => {
    if (options.length < 10) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const validate = () => {
    const newErrors = {};

    if (!question.trim()) {
      newErrors.question = 'Question is required';
    }

    const validOptions = options.filter(opt => opt.trim());
    if (validOptions.length < 2) {
      newErrors.options = 'At least 2 options are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    const pollData = {
      question: question.trim(),
      options: options.filter(opt => opt.trim()).map(opt => opt.trim()),
      expiresAt: expiresAt || null,
    };

    onSubmit(pollData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Question */}
      <div>
        <label htmlFor="question" className="block text-sm font-bold text-gray-900 mb-2">
          Question *
        </label>
        <input
          id="question"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What's your question?"
          className="w-full px-4 py-3 border-2 border-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
          maxLength={500}
          disabled={isLoading}
        />
        {errors.question && (
          <p className="text-red-600 text-sm mt-2 font-medium">{errors.question}</p>
        )}
      </div>

      {/* Options */}
      <div>
        <label className="block text-sm font-bold text-gray-900 mb-2">
          Options * (minimum 2)
        </label>
        <div className="space-y-3">
          {options.map((option, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={option}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
                className="flex-1 px-4 py-3 border-2 border-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                maxLength={200}
                disabled={isLoading}
              />
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemoveOption(index)}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 font-bold rounded-xl transition-colors border-2 border-red-600"
                  disabled={isLoading}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
        {errors.options && (
          <p className="text-red-600 text-sm mt-2 font-medium">{errors.options}</p>
        )}
        
        {options.length < 10 && (
          <button
            type="button"
            onClick={handleAddOption}
            className="mt-3 text-gray-900 hover:text-gray-700 text-sm font-bold"
            disabled={isLoading}
          >
            + Add option
          </button>
        )}
      </div>

      {/* Expiry (Optional) */}
      <div>
        <label htmlFor="expiresAt" className="block text-sm font-bold text-gray-900 mb-2">
          Expires At (optional)
        </label>
        <input
          id="expiresAt"
          type="datetime-local"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          className="w-full px-4 py-3 border-2 border-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
          disabled={isLoading}
          min={new Date().toISOString().slice(0, 16)}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-gray-900 text-white text-lg font-bold py-4 px-6 rounded-xl hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Creating...' : 'Create Poll'}
      </button>
    </form>
  );
};

export default PollForm;
