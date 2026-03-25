import { api } from './api';

export const getGlobalLeaderboard = (period = 'alltime') =>
  api.get('/leaderboard', { params: { period } });

export const getQuizLeaderboard = (quizId) =>
  api.get(`/leaderboard/quiz/${quizId}`);

export const getUserRank = () =>
  api.get('/leaderboard/me');
