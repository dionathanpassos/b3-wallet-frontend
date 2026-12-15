import { api } from '@/services/api';

export const dividendService = {
  list: async ({ accountId, assetId, type, startDate, endDate, page = 0, size = 10, sort = 'paymentDate,DESC' } = {}, signal) => {
    const { data } = await api.get('/dividends', {
      params: {
        accountId: accountId || undefined,
        assetId: assetId || undefined,
        type: type || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        size,
        sort,
      },
      signal,
    });
    return data;
  },
  create: async (payload) => (await api.post('/dividends', payload)).data,
  update: async (id, payload) => (await api.put(`/dividends/${id}`, payload)).data,
  remove: async (id) => { await api.delete(`/dividends/${id}`); },
};
