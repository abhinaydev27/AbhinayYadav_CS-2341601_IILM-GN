const User = require('../models/User');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password -googleId');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // only expose public data
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile', error: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { bio } = req.body;
    const update = {};
    if (bio !== undefined) update.bio = bio;

    // if a file was uploaded, push it to Cloudinary
    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'quizmaster/avatars', resource_type: 'image' },
          (error, res) => (error ? reject(error) : resolve(res))
        );
        stream.end(req.file.buffer);
      });
      update.avatar = result.secure_url;
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select('-password');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile', error: err.message });
  }
};

const getUserBadges = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('badges username');
    res.json({ badges: user.badges });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch badges', error: err.message });
  }
};

const getStreak = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('stats.currentStreak stats.bestStreak stats.lastActiveDate');
    res.json({
      currentStreak: user.stats.currentStreak,
      bestStreak: user.stats.bestStreak,
      lastActiveDate: user.stats.lastActiveDate,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch streak', error: err.message });
  }
};

module.exports = { getProfile, updateProfile, getUserBadges, getStreak };
