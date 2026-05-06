import api from './client';

export const measurementsApi = {
  list: (page = 1) =>
    api.get('/risk-measurements', { params: { page } }).then((r) => r.data),
  create: (payload) =>
    api.post('/risk-measurements', payload).then((r) => r.data),
  show: (id) =>
    api.get(`/risk-measurements/${id}`).then((r) => r.data),
};
