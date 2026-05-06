import api from './client';

export const adminUsersApi = {
  list: ({ page = 1, rol, q } = {}) =>
    api.get('/admin/users', { params: { page, rol, q } }).then((r) => r.data),
  show: (id) => api.get(`/admin/users/${id}`).then((r) => r.data),
  create: (payload) => api.post('/admin/users', payload).then((r) => r.data),
  update: (id, payload) =>
    api.put(`/admin/users/${id}`, payload).then((r) => r.data),
  destroy: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
};

export const adminHistoryApi = {
  list: (params = {}) =>
    api.get('/admin/risk-measurements', { params }).then((r) => r.data),
  show: (id) =>
    api.get(`/admin/risk-measurements/${id}`).then((r) => r.data),
  porUsuario: (userId, page = 1) =>
    api
      .get(`/admin/users/${userId}/risk-measurements`, { params: { page } })
      .then((r) => r.data),
};

/**
 * Recorre todas las páginas de un endpoint paginado de Laravel hasta cierto
 * límite y concatena los resultados.
 */
export async function fetchAllPaginated(fetcher, { maxPages = 10 } = {}) {
  const all = [];
  let totalAll = 0;
  for (let page = 1; page <= maxPages; page++) {
    const data = await fetcher(page);
    const items = data?.data || [];
    totalAll = data?.total || totalAll;
    all.push(...items);
    if (page >= (data?.last_page || 1)) break;
  }
  return { items: all, total: totalAll };
}
