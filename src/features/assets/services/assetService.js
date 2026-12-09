import { api } from '@/services/api';

export const assetService = {
  // Page do Spring: { content: [{ ticker, name, type, exchange, currency, sector, subSector, active, logoUrl }], totalPages, totalElements, number }
  list: async ({ ticker, type, page = 0, size = 10, sort } = {}, signal) => {
    const { data } = await api.get('/assets', {
      params: { ticker: ticker || undefined, type: type || undefined, page, size, sort },
      signal,
    });
    return data;
  },

  // GET /assets/ticker/{ticker}: busca exata. 404 => null (a tela mostra "Ativo não encontrado").
  findByTicker: async (ticker, signal) => {
    try {
      const { data } = await api.get(`/assets/ticker/${encodeURIComponent(ticker)}`, { signal });
      return data;
    } catch (err) {
      if (err.response?.status === 404) return null;
      throw err;
    }
  },
};
