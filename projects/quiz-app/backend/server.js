require('dotenv').config();
const http = require('http');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./src/config/db');
const { connectRedis } = require('./src/config/redis');
const { initSocket } = require('./src/utils/socket');
const errorHandler = require('./src/middleware/errorHandler');

// route modules
const authRoutes = require('./src/routes/auth');
const quizRoutes = require('./src/routes/quiz');
const questionRoutes = require('./src/routes/question');
const attemptRoutes = require('./src/routes/attempt');
const leaderboardRoutes = require('./src/routes/leaderboard');
const analyticsRoutes = require('./src/routes/analytics');
const adminRoutes = require('./src/routes/admin');
const userRoutes = require('./src/routes/user');

const app = express();
const server = http.createServer(app);

// connect to databases
connectDB();
connectRedis();

// security headers
app.use(helmet());

// CORS — allow only the configured client origin
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// HTTP request logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// JSON body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// mount routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/quizzes', quizRoutes);
app.use('/api/v1/questions', questionRoutes);
app.use('/api/v1/attempts', attemptRoutes);
app.use('/api/v1/leaderboard', leaderboardRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/users', userRoutes);

// health check
app.get('/api/v1/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// 404 handler for unmatched routes
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// global error handler (must be last)
app.use(errorHandler);

// initialize Socket.IO
initSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});
