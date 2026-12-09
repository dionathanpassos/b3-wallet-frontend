import {
  BarChart3,
  BriefcaseBusiness,
  Calculator,
  Landmark,
  ReceiptText,
  Search,
} from 'lucide-react';

export const NAVIGATION = [
  { href: '#recursos', label: 'Recursos' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#numeros', label: 'Entenda os números' },
  { href: '#perguntas', label: 'Perguntas' },
];

export const FEATURES = [
  {
    icon: Landmark,
    title: 'Corretoras organizadas',
    text: 'Cadastre suas corretoras e consulte as posições relacionadas a cada uma.',
  },
  {
    icon: ReceiptText,
    title: 'Histórico de operações',
    text: 'Registre compras e vendas com ativo, corretora, quantidade, preço e data.',
  },
  {
    icon: Calculator,
    title: 'Preço médio e total investido',
    text: 'Consulte os valores de preço médio e total investido disponibilizados para cada posição.',
  },
  {
    icon: BarChart3,
    title: 'Resultado e rentabilidade',
    text: 'Acompanhe os indicadores em reais e porcentagem retornados pela plataforma.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Posições por ativo e corretora',
    text: 'Filtre a carteira por tipo de ativo ou corretora e ordene os resultados.',
  },
  {
    icon: Search,
    title: 'Busca de ações e FIIs',
    text: 'Pesquise ativos pelo ticker e consulte as informações disponíveis no catálogo.',
  },
];

export const STEPS = [
  {
    title: 'Crie sua conta',
    text: 'Informe seus dados para acessar a plataforma.',
  },
  {
    title: 'Cadastre corretoras e operações',
    text: 'Organize suas corretoras e registre as compras e vendas que deseja acompanhar.',
  },
  {
    title: 'Consulte sua carteira',
    text: 'Veja as posições e os indicadores que a plataforma disponibiliza para os registros feitos.',
  },
];

export const SHOWCASES = [
  {
    id: 'operacoes',
    eyebrow: 'REGISTRO',
    title: 'Um histórico claro das suas operações',
    text: 'Registre compras e vendas de ações e FIIs, associando cada operação a uma corretora e a um ativo do catálogo.',
    points: [
      'Informe tipo, quantidade, preço e data',
      'Consulte e filtre o histórico de transações',
      'Remova uma operação caso precise corrigir um registro',
    ],
    visual: 'transaction',
  },
  {
    id: 'carteira',
    eyebrow: 'ACOMPANHAMENTO',
    title: 'Posições com os dados que importam',
    text: 'Consulte a quantidade, o preço médio e os valores de mercado fornecidos pela API, com filtros por tipo e corretora.',
    points: [
      'Ordene por ativo ou por corretora',
      'Veja resultado e rentabilidade quando esses campos forem retornados',
      'Abra o cadastro do ativo a partir do ticker',
    ],
    visual: 'portfolio',
  },
];

export const TERMS = [
  {
    term: 'Preço médio',
    text: 'Valor médio por ação ou cota, conforme informado para a posição.',
  },
  {
    term: 'Total investido',
    text: 'Valor total investido que aparece para a posição selecionada.',
  },
  {
    term: 'Valor de mercado e resultado',
    text: 'Valores de mercado e resultado apresentados conforme os dados disponíveis para a posição.',
  },
  {
    term: 'Rentabilidade',
    text: 'Percentual de rentabilidade informado para a posição.',
  },
];

export const ROADMAP = [
  { title: 'Proventos', text: 'Histórico e consulta de proventos ainda não fazem parte das telas disponíveis.' },
  { title: 'Extratos', text: 'Uma visão dedicada de extratos segue pendente no frontend.' },
  { title: 'Evolução do patrimônio', text: 'A série histórica de evolução patrimonial ainda não está disponível.' },
  { title: 'Mercado', text: 'Informações de mercado ampliadas estão previstas para uma etapa futura.' },
];

export const FAQ = [
  {
    question: 'Quais ativos posso acompanhar?',
    answer: 'As telas e o catálogo implementados contemplam ações e fundos imobiliários (FIIs).',
  },
  {
    question: 'Como começo a organizar minha carteira?',
    answer: 'Crie sua conta, cadastre uma corretora e registre as compras e vendas que deseja acompanhar.',
  },
  {
    question: 'Quais dados aparecem nas posições?',
    answer: 'A tela apresenta os campos retornados pela API, como quantidade, preço médio, preço atual, total investido, valor de mercado, resultado e rentabilidade. Valores ausentes são mostrados como indisponíveis.',
  },
  {
    question: 'O InvestTrack executa compras ou recomenda ativos?',
    answer: 'Não. As telas implementadas servem para registrar e acompanhar operações; não oferecem negociação nem recomendações de investimento.',
  },
  {
    question: 'Quais recursos ainda estão em desenvolvimento?',
    answer: 'Proventos, extratos, evolução patrimonial e informações ampliadas de mercado ainda não estão disponíveis.',
  },
];
