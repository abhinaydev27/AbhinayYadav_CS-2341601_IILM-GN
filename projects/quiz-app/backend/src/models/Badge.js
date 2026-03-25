const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    icon: { type: String, default: '🏅' }, // emoji icon
    // JSON condition definition e.g. { "quizzesAttempted": 10 }
    condition: { type: mongoose.Schema.Types.Mixed, default: {} },
    tier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Badge', badgeSchema);
