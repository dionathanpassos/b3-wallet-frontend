export const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0);

// Aceita 'yyyy-MM-dd' ou ISO completo e devolve dd/mm/aaaa.
export function formatDate(value) {
  if (!value) return '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return new Intl.DateTimeFormat('pt-BR').format(date);
}

// 13,64 -> "13,64%" | com sign: "+13,64%" / "-13,64%"
export function formatPercent(value, { sign = false, digits = 2 } = {}) {
  const n = Number(value ?? 0);
  const text = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Math.abs(n));
  const prefix = n < 0 ? '-' : sign && n > 0 ? '+' : '';
  return `${prefix}${text}%`;
}

export const MASK = 'R$ ••••••';

export const formatNumber = (value) => new Intl.NumberFormat('pt-BR').format(value ?? 0);

// Data local de hoje no formato yyyy-MM-dd (valor de <input type="date">)
export function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
