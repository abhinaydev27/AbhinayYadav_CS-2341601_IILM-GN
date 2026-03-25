import { api } from './api';

export const getQuizzes = (params) =>
  api.get('/quizzes', { params });

export const getQuizById = (id) =>
  api.get(`/quizzes/${id}`);

export const createQuiz = (data) =>
  api.post('/quizzes', data);

export const updateQuiz = (id, data) =>
  api.put(`/quizzes/${id}`, data);

export const deleteQuiz = (id) =>
  api.delete(`/quizzes/${id}`);

export const getMyQuizzes = () =>
  api.get('/quizzes/my');

export const toggleBookmark = (id) =>
  api.post(`/quizzes/${id}/bookmark`);

export const getBookmarked = () =>
  api.get('/quizzes/bookmarked');

export const getByShareToken = (token) =>
  api.get(`/quizzes/share/${token}`);

export const publishQuiz = (id) =>
  api.patch(`/quizzes/${id}/publish`);
