const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  rank: { type: Number, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 }, // seconds (lower is better for tie-break)
  attempts: { type: Number, default: 1 },
  updatedAt: { type: Date, default: Date.now },
});

const leaderboardSchema = new mongoose.Schema(
  {
    // null means this is the global leaderboard
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      default: null,
    },

    period: {
      type: String,
      enum: ['alltime', 'weekly', 'daily'],
      default: 'alltime',
    },

    entries: [entrySchema],

    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

// ensure one leaderboard doc per quiz+period combo
leaderboardSchema.index({ quiz: 1, period: 1 }, { unique: true });

module.exports = mongoose.model('Leaderboard', leaderboardSchema);
