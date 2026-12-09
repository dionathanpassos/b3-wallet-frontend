import { api } from '@/services/api';

export const transactionService = {
  // Page do Spring. Filtros: accountId, assetId, type (BUYING|SELLING), startDate, endDate (yyyy-MM-dd)
  list: async ({ accountId, assetId, type, startDate, endDate, page = 0, size = 10, sort } = {}, signal) => {
    const { data } = await api.get('/transactions', {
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
  getById: async (id) => (await api.get(`/transactions/${id}`)).data,
  // { accountId, assetId, type, quantity, unitPrice, transactionDate }
  create: async (payload) => (await api.post('/transactions', payload)).data,
  remove: async (id) => { await api.delete(`/transactions/${id}`); },
};
