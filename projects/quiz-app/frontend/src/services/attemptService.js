import { api } from './api';

export const startAttempt = (quizId) =>
  api.post('/attempts/start', { quizId });

export const submitAttempt = (attemptId, answers) =>
  api.post(`/attempts/${attemptId}/submit`, { answers });

export const getAttempt = (id) =>
  api.get(`/attempts/${id}`);

export const getUserAttempts = (quizId) =>
  api.get('/attempts', { params: quizId ? { quizId } : {} });
