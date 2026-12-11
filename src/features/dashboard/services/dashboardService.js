import { api } from '@/services/api';

export const dashboardService = {
  // { totalPatrimony, totalInvested, totalProfit, profitability }
  summary: async (signal) => (await api.get('/dashboard/summary', { signal })).data,
  // { totalPatrimony, items: [{ category, amount }] }
  allocation: async (signal) => (await api.get('/dashboard/allocation', { signal })).data,
  // [{ snapshotDate, totalInvested, totalMarketValue }]
  evolution: async ({ period = 'TWELVE_MONTHS', accountId } = {}, signal) => (
    await api.get('/dashboard/evolution', { params: { period, accountId }, signal })
  ).data,
};
