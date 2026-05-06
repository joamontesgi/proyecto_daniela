import api from './client';

export const authApi = {
  login: (payload) => api.post('/login', payload).then((r) => r.data),
  register: (payload) => api.post('/register', payload).then((r) => r.data),
  me: () => api.get('/me').then((r) => r.data),
  logout: () => api.post('/logout').then((r) => r.data),
};
