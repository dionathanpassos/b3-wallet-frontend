import { Calculator, Landmark, PieChart, ReceiptText, Search, TrendingUp } from 'lucide-react';

export const NAV = [
  { href: '#recursos', label: 'Recursos' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#numeros', label: 'Entenda os números' },
  { href: '#perguntas', label: 'Perguntas' },
];

export const FEATURES = [
  {
    icon: Landmark,
    title: 'Várias corretoras, uma só carteira',
    text: 'Cadastre corretoras e consulte as posições relacionadas a cada uma, com filtro por corretora.',
  },
  {
    icon: ReceiptText,
    title: 'Histórico de compras e vendas',
    text: 'Registre cada operação com data, quantidade e preço. Consulte o histórico com filtros por corretora, ativo, tipo ou período.',
  },
  {
    icon: Calculator,
    title: 'Preço médio e total investido',
    text: 'Consulte os valores de preço médio e total investido retornados para cada posição.',
  },
  {
    icon: TrendingUp,
    title: 'Resultado e rentabilidade',
    text: 'Acompanhe o resultado em reais e a rentabilidade em porcentagem informados para as posições.',
  },
  {
    icon: PieChart,
    title: 'Distribuição entre ações e FIIs',
    text: 'Consulte no painel a alocação por categoria com base nos dados disponibilizados pela API.',
  },
  {
    icon: Search,
    title: 'Busca de ativos da B3',
    text: 'Pesquise pelo ticker e consulte os ativos disponíveis no catálogo, com categoria e demais informações cadastradas.',
  },
];

export const STEPS = [
  {
    title: 'Crie sua conta',
    text: 'Informe nome, e-mail e senha para acessar a plataforma.',
  },
  {
    title: 'Cadastre corretoras e operações',
    text: 'Cadastre suas corretoras e registre compras e vendas, escolhendo o ativo pelo ticker.',
  },
  {
    title: 'Acompanhe sua carteira',
    text: 'Consulte posições, preços e indicadores conforme os dados dos seus registros e da API.',
  },
];

export const TERMS = [
  {
    term: 'Total investido',
    text: 'Valor que você investiu em cada ativo, somando as operações registradas. A carteira usa os valores retornados pela API.',
  },
  {
    term: 'Preço médio',
    text: 'Quanto você pagou, em média, por ação ou cota. O preço médio é fornecido pela API e exibido sem recálculo no frontend.',
    formula: 'Preço médio = total investido ÷ quantidade',
  },
  {
    term: 'Resultado e rentabilidade',
    text: 'O resultado compara o valor de mercado com o total investido. A rentabilidade apresenta esse resultado em porcentagem. A tela mostra os campos retornados pela API.',
    formula: 'Resultado = valor de mercado − total investido',
  },
  {
    term: 'Alocação',
    text: 'Distribuição do patrimônio entre categorias, como ações e FIIs, conforme os valores disponibilizados para cada categoria no painel.',
  },
];

export const ROADMAP = [
  { title: 'Proventos', text: 'Dividendos, JCP e rendimentos de FIIs recebidos, com histórico e calendário de pagamentos.' },
  { title: 'Extratos', text: 'Uma visão cronológica de tudo o que aconteceu na sua carteira, por período.' },
  { title: 'Evolução do patrimônio', text: 'Um gráfico mostrando como a sua carteira cresceu ao longo dos meses.' },
  { title: 'Mercado', text: 'Ibovespa e as maiores altas e baixas do dia ao lado da sua carteira.' },
];

export const FAQ = [
  {
    q: 'O InvestTrack é uma corretora?',
    a: 'Não. A plataforma permite registrar operações e acompanhar posições. As telas atuais não executam ordens nem movimentam dinheiro.',
  },
  {
    q: 'Preciso conectar minha conta da corretora?',
    a: 'Não há conexão automática nas telas atuais. Você cadastra suas corretoras e registra as operações que deseja acompanhar.',
  },
  {
    q: 'Quais ativos posso acompanhar?',
    a: 'Ações e fundos imobiliários (FIIs) disponíveis no catálogo de busca por ticker.',
  },
  {
    q: 'Posso usar mais de uma corretora?',
    a: 'Sim. Cadastre suas corretoras e filtre as posições por corretora na carteira.',
  },
  {
    q: 'O InvestTrack recomenda investimentos?',
    a: 'Não. É uma ferramenta de registro e acompanhamento; não fornece recomendações de compra ou venda.',
  },
  {
    q: 'Já mostra proventos e evolução do patrimônio?',
    a: 'Ainda não. Proventos, extratos, evolução do patrimônio e informações ampliadas de mercado estão marcados como “Em breve”.',
  },
];
