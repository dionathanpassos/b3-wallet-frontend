# B3 Wallet — Frontend

Aplicação web para organizar e acompanhar investimentos em ativos negociados na B3. O frontend reúne corretoras, ativos, posições e transações em uma interface responsiva e consome os dados de uma API REST Java com Spring Boot.

> **Status:** em desenvolvimento.

## Funcionalidades implementadas

- Landing pública em `/` com apresentação da plataforma, recursos implementados, prévias ilustrativas identificadas como fictícias, glossário, roadmap e FAQ.
- Cadastro, login, encerramento de sessão e renovação automática da sessão.
- Painel com resumo patrimonial e alocação por categoria, com opção para ocultar valores.
- Cadastro, consulta, edição e ativação ou desativação de corretoras.
- Consulta de ativos com filtros por ticker e tipo, detalhe por ticker e busca rápida.
- Carteira de posições com filtros por tipo e corretora, ordenação e paginação. Os valores de mercado, resultado e rentabilidade são exibidos conforme retornados pela API.
- Consulta de transações com filtros por corretora, ativo, tipo e período; criação e exclusão de transações.
- Alternância entre tema claro e escuro.

Extratos, proventos e configurações aparecem desabilitados como “Em breve” e ainda não estão implementados.

Após autenticar, o painel fica disponível em `/inicio`; as demais áreas autenticadas seguem acessíveis pela navegação da aplicação.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| React 18 | Interface baseada em componentes |
| JavaScript (ES modules) | Linguagem da aplicação |
| Vite 5 | Servidor local e build de produção |
| React Router 6 | Rotas e navegação |
| Axios | Requisições HTTP |
| Tailwind CSS 3 | Estilos responsivos e temas |
| lucide-react | Ícones |
| Node.js `node:test` | Testes nativos focados na formatação de valores da carteira |

## Arquitetura

O código é organizado por domínio em `src/features`. Cada área mantém suas páginas, componentes específicos e serviços de API junto à própria funcionalidade.

```text
src/
├── App.jsx                 composição principal
├── main.jsx                inicialização e providers
├── routes/                 rotas lazy-loaded e guards de acesso
├── components/
│   ├── ui/                 controles reutilizáveis
│   └── layout/             navegação e estrutura das páginas
├── context/                autenticação, tema e notificações
├── hooks/                  hooks compartilhados (useAsync, useDebounce)
├── services/api.js         cliente Axios, token e refresh
├── utils/                  erros, formatação e leitura do JWT
└── features/
    ├── auth/               login e cadastro
    ├── accounts/           corretoras
    ├── assets/             ativos, detalhes, busca e logos
    ├── dashboard/          resumo e alocação
    ├── landing/            página pública e componentes de apresentação
    ├── portfolio/          posições da carteira
    └── transactions/       consulta e manutenção de transações
```

As rotas autenticadas são protegidas por guards. As páginas são carregadas sob demanda. Componentes e hooks genéricos ficam compartilhados; integrações específicas ficam nos serviços de cada domínio.

## Integração com o backend

O frontend consome uma API REST desenvolvida em Java com Spring Boot, com base padrão `/api/v1`. As chamadas passam pelo cliente Axios em `src/services/api.js`.

| Área | Endpoints utilizados |
| --- | --- |
| Autenticação | `POST /auth/login`, `/auth/register`, `/auth/refresh` e `/auth/logout` |
| Painel | `GET /dashboard/summary` e `/dashboard/allocation` |
| Corretoras | `GET` e `POST /accounts`, `GET` e `PUT /accounts/{id}`, `PATCH /accounts/{id}/activate` e `/deactivate` |
| Ativos | `GET /assets` e `GET /assets/ticker/{ticker}` |
| Carteira | `GET /position` |
| Transações | `GET` e `POST /transactions`, `GET` e `DELETE /transactions/{id}` |

O access token é mantido em memória e enviado como `Bearer`. As requisições incluem credenciais para o cookie de refresh. Após uma resposta `401` em chamadas protegidas, o cliente tenta renovar a sessão uma vez e repete a chamada original. Os contratos e formatos esperados estão detalhados em [`docs/SPEC.md`](docs/SPEC.md).

## Requisitos

- Node.js 18 ou superior.
- npm.
- API Spring Boot disponível localmente ou acessível pela URL configurada.

## Instalação e execução local

```bash
git clone git@github.com:dionathanpassos/b3-wallet-frontend.git
cd b3-wallet-frontend
npm install
cp .env.example .env
npm run dev
```

Por padrão, a interface fica em `http://localhost:5173`. Em desenvolvimento, o Vite encaminha `/api` para `http://localhost:8080`.

Comandos disponíveis:

```bash
npm run dev             # servidor de desenvolvimento
npm run build           # build de produção em dist/
npm run preview         # pré-visualização do build
npm run test:portfolio  # testes de formatação de valores da carteira
```

## Configuração

O arquivo `.env.example` define:

```dotenv
VITE_API_URL=/api/v1
```

Esse valor atende ao proxy local do Vite. Para apontar diretamente a uma API em outro endereço, defina `VITE_API_URL` com a URL base terminada em `/api/v1`, por exemplo `https://api.seudominio.com/api/v1`. Nesse cenário, o backend precisa permitir a origem do frontend e credenciais CORS. Não coloque senhas, tokens ou outras credenciais em variáveis `VITE_*`, pois elas podem ser incluídas no código entregue ao navegador.

## Testes

`npm run test:portfolio` usa o executor nativo do Node.js e verifica formatação de valores positivos, negativos, zero e ausentes, além das classes visuais correspondentes. O projeto ainda não possui uma suíte automatizada para os fluxos completos com a API.

## Capturas de tela

Não há capturas reais das telas versionadas neste repositório no momento. Esta seção pode receber imagens da aplicação quando forem disponibilizadas.

## Autor

[Dionathan Passos](https://dionathanpassos.com.br)
