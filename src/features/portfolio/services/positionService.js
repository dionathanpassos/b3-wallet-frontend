import { api } from '@/services/api';

export const positionService = {
  // Somente leitura. Filtros: type (STOCK|FIIs), accountId. sort: "asset.ticker,asc" | "account.name,desc"
  list: async ({ type, accountId, page = 0, size = 10, sort } = {}, signal) => {
    const { data } = await api.get('/position', {
      params: { type: type || undefined, accountId: accountId || undefined, page, size, sort: sort || undefined },
      signal,
    });
    return data;
  },
};
