import mongoose from 'mongoose';

const voterSchema = new mongoose.Schema({
  deviceIdHash: {
    type: String,
    required: true
  },
  ipHash: {
    type: String,
    required: true
  },
  votedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const optionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  votes: {
    type: Number,
    default: 0,
    min: 0
  }
});

const pollSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  options: {
    type: [optionSchema],
    validate: {
      validator: function(arr) {
        return arr.length >= 2;
      },
      message: 'Poll must have at least 2 options'
    }
  },
  voters: {
    type: [voterSchema],
    default: []
  },
  adminTokenHash: {
    type: String,
    required: true
  },
  isClosed: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index for faster lookups
pollSchema.index({ createdAt: 1 });
pollSchema.index({ expiresAt: 1 });

// Method to check if poll is expired
pollSchema.methods.isExpired = function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

// Method to get total votes
pollSchema.methods.getTotalVotes = function() {
  return this.options.reduce((sum, option) => sum + option.votes, 0);
};

// Virtual for checking if poll is active
pollSchema.virtual('isActive').get(function() {
  return !this.isClosed && !this.isExpired();
});

// Include virtuals in JSON output
pollSchema.set('toJSON', { virtuals: true });
pollSchema.set('toObject', { virtuals: true });

const Poll = mongoose.model('Poll', pollSchema);

export default Poll;
