const { createClient } = require('redis');

let redisClient = null;

const connectRedis = async () => {
  try {
    redisClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });

    redisClient.on('error', (err) => console.warn('Redis error (non-fatal):', err.message));
    redisClient.on('connect', () => console.log('Redis connected'));

    await redisClient.connect();
  } catch (err) {
    // Redis is optional — app continues without it
    console.warn('Redis unavailable, continuing without cache:', err.message);
    redisClient = null;
  }
};

const getRedis = () => redisClient;

module.exports = { connectRedis, getRedis };
