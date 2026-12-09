import { api } from '@/services/api';

export const dashboardService = {
  // { totalPatrimony, totalInvested, totalProfit, profitability }
  summary: async (signal) => (await api.get('/dashboard/summary', { signal })).data,
  // { totalPatrimony, items: [{ category, amount }] }
  allocation: async (signal) => (await api.get('/dashboard/allocation', { signal })).data,
};
