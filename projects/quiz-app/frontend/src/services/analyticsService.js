import { api } from './api';

export const getUserStats = () =>
  api.get('/analytics/me');

export const getAccuracyHistory = () =>
  api.get('/analytics/accuracy');

export const getCategoryPerformance = () =>
  api.get('/analytics/categories');

export const getPlatformStats = () =>
  api.get('/analytics/platform');
