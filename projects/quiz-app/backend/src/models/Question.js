const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  isCorrect: { type: Boolean, default: false },
});

const questionSchema = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },

    type: {
      type: String,
      enum: ['mcq', 'multi-correct', 'true-false', 'fill-blank'],
      required: true,
    },

    text: { type: String, required: true, trim: true },
    explanation: { type: String, default: '' },

    media: {
      type: { type: String, enum: ['image', 'video', ''] , default: '' },
      url: { type: String, default: '' },
    },

    // for mcq / multi-correct / true-false
    options: [optionSchema],

    // correct answers for fill-blank questions (one per blank, case-insensitive)
    blanks: [{ type: String }],

    points: { type: Number, default: 10 },

    // per-question time override in seconds (0 = use quiz default)
    timeLimit: { type: Number, default: 0 },

    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'expert'],
      default: 'medium',
    },

    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
