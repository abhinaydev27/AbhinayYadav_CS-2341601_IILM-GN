const mongoose = require('mongoose');
const crypto = require('crypto');

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: 120,
    },
    description: { type: String, default: '', maxlength: 1000 },
    category: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'expert'],
      default: 'medium',
    },
    tags: [{ type: String, trim: true }],

    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],

    settings: {
      // total seconds allowed for the whole quiz (0 = no limit)
      timeLimit: { type: Number, default: 0 },
      // seconds per question (0 = no per-question limit)
      timeLimitPerQuestion: { type: Number, default: 0 },
      shuffleQuestions: { type: Boolean, default: false },
      shuffleOptions: { type: Boolean, default: false },
      showInstantFeedback: { type: Boolean, default: true },
      // 0 = unlimited
      maxAttempts: { type: Number, default: 0 },
      isPublic: { type: Boolean, default: true },
      // percentage needed to pass
      passingScore: { type: Number, default: 60 },
    },

    thumbnail: { type: String, default: '' },

    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },

    stats: {
      totalAttempts: { type: Number, default: 0 },
      avgScore: { type: Number, default: 0 },
      avgCompletionTime: { type: Number, default: 0 },
      rating: { type: Number, default: 0 },
    },

    // unique token used for shareable links
    shareToken: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(6).toString('hex'),
    },
  },
  { timestamps: true }
);

// text index for search
quizSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Quiz', quizSchema);
