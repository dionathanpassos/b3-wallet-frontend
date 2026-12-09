export const TRANSACTION_TYPES = [
  { value: 'BUYING', label: 'Compra' },
  { value: 'SELLING', label: 'Venda' },
];

export const transactionTypeLabel = (type) =>
  TRANSACTION_TYPES.find((t) => t.value === type)?.label ?? type ?? '—';

// Dados do ativo na transação. O DTO atual traz `ticker` e `logoUrl`; `assetName` e `assetType`
// (categoria) são opcionais. Atenção: `tx.type` é BUYING/SELLING, não a categoria do ativo.
export function txAsset(tx) {
  const ticker = tx.ticker ?? tx.assetTicker ?? tx.asset?.ticker ?? null;
  const logoUrl = tx.logoUrl ?? tx.assetLogoUrl ?? tx.asset?.logoUrl ?? null;
  return {
    ticker,
    name: tx.assetName ?? tx.asset?.name ?? null,
    type: tx.assetType ?? tx.asset?.type ?? null,
    logo: { ticker: ticker ?? '?', logoUrl },
  };
}

// "1.234,56", "5,41" ou "5.41" -> número (NaN se inválido)
export function parsePrice(text) {
  if (!text) return NaN;
  let t = String(text).trim();
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  return Number(t);
}
