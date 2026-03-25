const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  // indices of selected options (for mcq/multi-correct/true-false)
  selectedOptions: [{ type: Number }],
  // text entered by user for single fill-blank input (legacy)
  textAnswer: { type: String, default: '' },
  // per-blank answers for multi-blank questions
  blankAnswers: [{ type: String }],
  isCorrect: { type: Boolean, default: false },
  timeTaken: { type: Number, default: 0 }, // seconds spent on this question
  pointsEarned: { type: Number, default: 0 },
});

const attemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },

    answers: [answerSchema],

    score: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    timeTaken: { type: Number, default: 0 }, // total seconds for the whole attempt

    passed: { type: Boolean, default: false },

    completedAt: { type: Date, default: null },

    // anti-cheat: track how many times user left the quiz tab
    tabSwitchCount: { type: Number, default: 0 },

    deviceInfo: {
      userAgent: { type: String, default: '' },
      platform: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Attempt', attemptSchema);
