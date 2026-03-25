const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  earnedAt: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      minlength: 6,
      // not required for Google OAuth users
    },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 200 },
    role: {
      type: String,
      enum: ['player', 'creator', 'admin'],
      default: 'player',
    },
    googleId: { type: String, default: null },

    // gameplay statistics
    stats: {
      quizzesAttempted: { type: Number, default: 0 },
      totalScore: { type: Number, default: 0 },
      avgAccuracy: { type: Number, default: 0 },
      bestStreak: { type: Number, default: 0 },
      currentStreak: { type: Number, default: 0 },
      lastActiveDate: { type: Date, default: null },
    },

    badges: [badgeSchema],

    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' }],

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// hash password before saving if it was modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// compare plain password against stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// return safe user object without sensitive fields
userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.googleId;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
