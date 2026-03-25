import { api } from './api';

export const loginUser = (credentials) =>
  api.post('/auth/login', credentials);

export const registerUser = (userData) =>
  api.post('/auth/register', userData);

export const googleLogin = (token) =>
  api.post('/auth/google', { token });

export const fetchCurrentUser = () =>
  api.get('/auth/me');

export const changePassword = (passwords) =>
  api.patch('/auth/password', passwords);

export const logoutUser = () =>
  api.post('/auth/logout');
