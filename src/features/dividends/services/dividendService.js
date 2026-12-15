import { api } from '@/services/api';

export const dividendService = {
  list: async ({ page = 0, size = 10 } = {}, signal) => {
    const { data } = await api.get('/dividends', { params: { page, size }, signal });
    return data;
  },
  create: async (payload) => (await api.post('/dividends', payload)).data,
  update: async (id, payload) => (await api.put(`/dividends/${id}`, payload)).data,
  remove: async (id) => { await api.delete(`/dividends/${id}`); },
};
