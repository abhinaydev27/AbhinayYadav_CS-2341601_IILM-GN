const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// send token + public user data
const sendAuthResponse = (res, statusCode, user) => {
  const token = signToken({ id: user._id, role: user.role });
  res.status(statusCode).json({ token, user: user.toPublicJSON() });
};

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) {
      const field = exists.email === email ? 'email' : 'username';
      return res.status(409).json({ message: `${field} already taken` });
    }

    const user = await User.create({ username, email, password });
    sendAuthResponse(res, 201, user);
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(401).json({ message: 'Account deactivated' });
    }

    sendAuthResponse(res, 200, user);
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

const googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ message: 'idToken required' });

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { sub: googleId, email, name, picture } = ticket.getPayload();

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (!user) {
    // generate a username from the email prefix with fallback uniqueness via googleId suffix
    const baseUsername = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');
    const suffix = googleId.slice(-6); // last 6 chars of googleId are unique enough
    const username = `${baseUsername}_${suffix}`;
    user = await User.create({ username, email, googleId, avatar: picture, role: 'player' });
    } else if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }

    sendAuthResponse(res, 200, user);
  } catch (err) {
    res.status(401).json({ message: 'Google authentication failed', error: err.message });
  }
};

const logout = (_req, res) => {
  // JWT is stateless — client must discard the token
  res.json({ message: 'Logged out successfully' });
};

const getMe = (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    const valid = await user.comparePassword(oldPassword);
    if (!valid) return res.status(401).json({ message: 'Current password is incorrect' });

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Password change failed', error: err.message });
  }
};

const refreshToken = (req, res) => {
  // req.user is already verified by authenticate middleware
  const token = signToken({ id: req.user._id, role: req.user.role });
  res.json({ token });
};

module.exports = { register, login, googleAuth, logout, getMe, changePassword, refreshToken };
