// Valores enviados no parâmetro `type` da API. Se o enum do backend usar outro nome, ajuste só aqui.
export const ASSET_TYPES = [
  { value: 'STOCK', label: 'Ações' },
  { value: 'FIIs', label: 'FIIs' },
];

export function assetTypeLabel(type) {
  const key = String(type ?? '').toUpperCase();
  if (key === 'STOCK') return 'Ações';
  if (key === 'FIIS' || key === 'FII') return 'FIIs';
  return type || '—';
}

const SECTORS = {
  Miscellaneous: 'Diversos',
  Finance: 'Financeiro',
  'Energy Minerals': 'Energia e minerais',
  'Non-Energy Minerals': 'Minerais não energéticos',
  Utilities: 'Utilidade pública',
  'Retail Trade': 'Varejo',
  'Technology Services': 'Serviços de tecnologia',
  'Electronic Technology': 'Tecnologia eletrônica',
  'Process Industries': 'Indústria de processos',
  'Producer Manufacturing': 'Indústria manufatureira',
  'Consumer Non-Durables': 'Bens de consumo não duráveis',
  'Consumer Durables': 'Bens de consumo duráveis',
  'Consumer Services': 'Serviços ao consumidor',
  'Commercial Services': 'Serviços comerciais',
  'Industrial Services': 'Serviços industriais',
  'Distribution Services': 'Distribuição',
  'Health Services': 'Serviços de saúde',
  'Health Technology': 'Tecnologia em saúde',
  Transportation: 'Transporte',
  Communications: 'Comunicações',
};

// Setor/subsetor podem chegar null; `empty` define o texto nesse caso.
export const sectorLabel = (sector, empty = '—') => (sector ? SECTORS[sector] ?? sector : empty);
export const subSectorLabel = (sub, empty = '—') => sub || empty;
