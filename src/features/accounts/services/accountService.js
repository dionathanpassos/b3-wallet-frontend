import { api } from '@/services/api';

export const accountService = {
  // Retorna Page do Spring: { content, totalPages, totalElements, number, size }
  list: async ({ name, page = 0, size = 10, sort = 'name,asc' } = {}, signal) => {
    const { data } = await api.get('/accounts', { params: { name, page, size, sort }, signal });
    return data;
  },
  // Todas as corretoras (para selects). Assume poucas contas por usuário.
  listAll: async (signal) => (await accountService.list({ size: 100, sort: 'name,asc' }, signal)).content,
  getById: async (id) => (await api.get(`/accounts/${id}`)).data,
  create: async (payload) => (await api.post('/accounts', payload)).data,
  update: async (id, payload) => (await api.put(`/accounts/${id}`, payload)).data,
  activate: async (id) => (await api.patch(`/accounts/${id}/activate`)).data,
  deactivate: async (id) => (await api.patch(`/accounts/${id}/deactivate`)).data,
};

// O campo de status do DTO ainda não foi confirmado; aceitamos variações comuns.
export const isAccountActive = (a) => a.active ?? a.isActive ?? true;
