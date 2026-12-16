# InvestTrack Web — Especificação do projeto

> Documento para agentes de IA e desenvolvedores que vão continuar a implementação do frontend.
> Leia inteiro antes de alterar código. Mantenha os padrões descritos aqui.

## 1. Visão geral

InvestTrack é um sistema multiusuário de controle de investimentos em **ações e FIIs** (B3). O backend é uma API REST em **Java/Spring Boot** (`http://localhost:8080/api/v1`, autenticação JWT). Este repositório é o **frontend**.

- Idioma da interface: **português (pt-BR)**. Moeda **R$**. Datas **dd/mm/aaaa** na tela e **yyyy-MM-dd** na API.
- Temas **claro e escuro**.
- Ativos (ações/FIIs) são **globais** entre usuários e somente leitura. Corretoras, transações e posições pertencem ao usuário logado.

> **Aviso:** o código foi gerado sem ser executado contra a API real. Ao pegar o projeto, rode `npm install && npm run dev`, valide cada tela e corrija o que aparecer.

## 2. Stack e como rodar

| Item | Escolha |
|---|---|
| Framework | React 18, **JavaScript** (não usar TypeScript sem alinhar) |
| Build | Vite 5 |
| Estilo | Tailwind CSS 3.4 (`darkMode: 'class'`, cores por variáveis CSS) |
| HTTP | Axios |
| Rotas | react-router-dom 6 |
| Ícones | lucide-react |
| Fonte | Plus Jakarta Sans (Google Fonts, com fallback) |

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

- O Vite faz **proxy** de `/api` para `http://localhost:8080` (`vite.config.js`), evitando CORS e permitindo o cookie de refresh em desenvolvimento.
- `VITE_API_URL` (padrão `/api/v1`). Em produção o Spring precisa liberar CORS com `allowCredentials(true)` e origem explícita.

## 3. Estrutura de pastas (organizada por feature)

```
src/
  App.jsx                      só renderiza <AppRoutes />
  main.jsx                     providers (Router > Theme > Toast > Auth)
  index.css                    tokens de cor (variáveis CSS) claro/escuro
  routes/
    AppRoutes.jsx              tabela de rotas (telas carregadas com React.lazy)
    RouteGuards.jsx            ProtectedRoute, GuestRoute
  components/
    ui/                        componentes genéricos (sem regra de negócio)
      index.js                 barrel: Alert, Button, Field, Logo, Modal, Pagination,
                               SelectField, Splash, StatusBadge, ThemeToggle
    layout/Layout.jsx          sidebar + cabeçalho + busca global de ativos
  context/                     AuthContext, ThemeContext, ToastContext (providers globais)
  hooks/                       useAsync, useDebounce (genéricos)
  services/api.js              instância Axios, interceptors e refresh de token
  utils/                       errors, format, jwt (genéricos)
  features/
    auth/          components/AuthShell · pages/Login, Register
    landing/       content.js · components (header, prévias e seções) · pages/Landing (página pública)
    dashboard/     components/SummaryBanner, AllocationCard · pages/Dashboard · services/dashboardService
    portfolio/     pages/Portfolio · services/positionService
    accounts/      components/AccountFormModal · pages/Accounts · services/accountService · index.js
    assets/        components/AssetLogo, AssetSearch, TypeBadge · pages/Assets, AssetDetail
                   · services/assetService · utils/assets · index.js
    transactions/  components/TransactionFormModal, TransactionTypeBadge · pages/Transactions
                   · services/transactionService · utils/transactions
    dividends/     components/DividendFormModal · pages/Dividends · services/dividendService
```

### 3.1 Regras de arquitetura

- **Alias `@` = `src/`** (configurado em `vite.config.js` e `jsconfig.json`). Use `@/components/ui`, `@/utils/format`, etc.
- **Dentro de uma feature**, importe por caminho relativo (`../services/...`). Para o que é compartilhado, use `@/...`.
- **Entre features, importe somente pelo `index.js` (barrel) da feature** (ex.: `import { AssetSearch } from '@/features/assets'`). Nunca por caminho profundo. Hoje só `assets` e `accounts` expõem barrel, porque são usadas por outras telas; crie o `index.js` de uma feature apenas quando outra parte do app precisar dela.
- **`components/ui` não importa nada de `features/`.** `context/`, `hooks/`, `utils/` e `services/api.js` também são genéricos e não conhecem features.
- Código usado por **uma única feature** fica dentro dela (ex.: `features/assets/utils/assets.js`), não em `utils/` global.
- **Páginas** são `export default` e carregadas sob demanda em `routes/AppRoutes.jsx` com `React.lazy`.
- Serviços de feature usam apenas a instância `api` de `services/api.js`, sem lógica de UI.

## 4. Rotas do frontend

| Rota | Tela | Acesso |
|---|---|---|
| `/` | Landing pública | público |
| `/login`, `/cadastro` | Login / Cadastro (abas no mesmo cartão) | público (GuestRoute) |
| `/inicio` | Dashboard (início) | autenticado |
| `/carteira` | Minha carteira (posições) | autenticado |
| `/corretoras` | Corretoras | autenticado |
| `/ativos`, `/ativos/:ticker` | Lista e detalhe de ativo | autenticado |
| `/transacoes` | Transações | autenticado |
| `/proventos` | Proventos | autenticado |

Menu lateral (`components/layout/Layout.jsx`): itens ativos em `links`; itens ainda não implementados em `soon` (aparecem desabilitados com selo "Em breve": **Extratos** e **Configurações**). Proventos tem rota protegida em `/proventos`. O título/subtítulo do cabeçalho vem do objeto `meta` por rota em `Layout.jsx`. As rotas ficam em `routes/AppRoutes.jsx`.

A landing pública apresenta recursos implementados, passos de uso, prévias conceituais do painel/formulários/tabelas, glossário, roadmap e FAQ; não consulta nem simula dados da API. As prévias usam ativos e valores fictícios do material de referência, identificados visivelmente como exemplos ilustrativos. A página usa os tokens de tema, navegação responsiva e respeita `prefers-reduced-motion`. O login e o item Início levam ao Dashboard autenticado em `/inicio`.

## 5. Autenticação (como funciona)

Endpoints (todos sob `/api/v1/auth`): `POST /login`, `POST /register`, `POST /refresh`, `POST /logout`.

- `login` e `refresh` retornam `{ "accessToken": "..." }` e definem o cookie HttpOnly `refreshToken`.
- O **access token fica só em memória** (variável em `services/api.js`). Nunca guardar token em localStorage/sessionStorage.
- Axios usa `withCredentials: true`. Um interceptor de resposta, ao receber **401** em rota que não seja `/auth/*`, chama `/auth/refresh` **uma única vez** (requisições simultâneas compartilham a mesma promessa) e repete a chamada original; se falhar, limpa a sessão e o `ProtectedRoute` redireciona ao login.
- Ao abrir o app, `AuthContext` tenta restaurar a sessão via `/auth/refresh` (tela de carregamento enquanto isso).
- Um usuário já autenticado que acessar `/login` ou `/cadastro` é encaminhado para `/inicio`, exceto quando existe uma rota protegida originalmente solicitada.
- **Dados do usuário** (`utils/jwt.js → userFromToken`): claims do JWT `name` (primeiro nome ou nome completo), `lastName`, `email` (também `firstName`, `given_name`, `family_name`). O `sub` é o **id** do usuário, não é usado como e-mail. Sem claims, usa o perfil guardado em `localStorage['investtrack-profile']` (nome/e-mail, não sensível) gravado no login/cadastro, e por fim deriva do e-mail.
- Cadastro envia `{ firstName, lastName, email, password }` (senha mínima de 8 caracteres) e redireciona ao login.

## 6. Padrão de erros da API

```json
{ "status": 404, "message": "Not Found", "error": "Ativo não encontrado",
  "path": "/api/v1/assets/ticker/X", "method": "GET",
  "timestamp": "2026-12-05T13:48:27", "fieldErrors": null }
```

- `error` contém o **texto legível em português**; `message` é o termo técnico em inglês. `fieldErrors` (mapa campo → mensagem) só existe em erros de validação (400), senão é `null`.
- Use sempre `parseApiError(err)` (`utils/errors.js`): retorna `{ message, fieldErrors, status }` e trata falha de rede. Mapeie `fieldErrors` para os campos dos formulários (as chaves são os nomes dos campos do JSON enviado).

## 7. Contrato da API por módulo

Todas as listagens paginadas retornam o `Page` do Spring: `content[]`, `totalElements`, `totalPages`, `number`, `size`, etc. O frontend usa **página 0-based**.

### 7.1 Corretoras (`/accounts`)

| Método | Rota | Observação |
|---|---|---|
| POST | `/accounts` | `{ "name": "Rico", "description": "XP Investimentos" }` |
| GET | `/accounts?name=&page=&size=&sort=` | padrão do backend: `name` DESC; o front envia `sort=name,asc|desc` |
| GET | `/accounts/{id}` | |
| PUT | `/accounts/{id}` | mesmo corpo do POST |
| PATCH | `/accounts/{id}/activate` e `/deactivate` | |

DTO assumido: `id`, `name`, `description`, `active` (booleano; `isAccountActive()` em `features/accounts/services/accountService.js` aceita variações). `accountService.listAll()` (`@/features/accounts`) busca até 100 corretoras para selects.

### 7.2 Ativos (`/assets`) — global, somente leitura

- `GET /assets?ticker=&type=&page=&size=&sort=` — busca **parcial** por ticker (autocomplete e listagem). Padrão `sort=name,ASC`.
- `GET /assets/ticker/{ticker}` — busca **exata**; 404 → `error: "Ativo não encontrado"` (o front trata como "não encontrado").
- `type`: `STOCK` | `FIIs` (rótulos na UI: **Ações** | **FIIs**; ver `features/assets/utils/assets.js`).

```json
{ "id": 106, "ticker": "MXRF11", "name": "MAXI RENDA FUNDO...", "type": "FIIs",
  "exchange": "B3", "currency": "BRL", "sector": "Miscellaneous", "subSector": "Logística",
  "active": true, "logoUrl": "https://icons.brapi.dev/icons/MXRF11.svg" }
```

- `sector` e `subSector` podem ser `null` (exibir "—" / "Não informado"). Setores vêm em inglês; `features/assets/utils/assets.js` traduz os comuns.
- `logoUrl` terminando em `/BRAPI.svg` é um **placeholder genérico** → tratado como sem logo (fallback com iniciais).

### 7.3 Transações (`/transactions`)

- `POST /transactions`
  ```json
  { "accountId": 1, "assetId": 13, "type": "BUYING", "quantity": 100, "unitPrice": 5.41, "transactionDate": "2026-09-16" }
  ```
  `type`: `BUYING` (Compra) | `SELLING` (Venda). `assetId` vem do autocomplete (`AssetSearch` → `asset.id`).
- `GET /transactions?accountId=&assetId=&type=&startDate=&endDate=&search=&page=&size=&sort=` — padrão `transactionDate` DESC; `search` ainda não é usado. Datas `yyyy-MM-dd`.
- `GET /transactions/{id}` (serviço existe, sem tela) e `DELETE /transactions/{id}`. **Não há PUT** (sem edição).
- Item da listagem:
  ```json
  { "id": 2, "accountId": 1, "accountName": "RICO", "assetId": 106, "ticker": "MXRF11",
    "logoUrl": "https://...", "type": "BUYING", "quantity": 10, "unitPrice": 10.00,
    "totalAmount": 100.00, "transactionDate": "2026-10-16", "createdAt": "2026-11-23T17:43:52Z" }
  ```
  Atenção: aqui `type` é BUYING/SELLING (tipo da transação), **não** a categoria do ativo. O front também aceita `assetName` e `assetType` (categoria) quando o backend os incluir (`txAsset()` em `features/transactions/utils/transactions.js`).

### 7.4 Minha carteira (`/position`) — somente leitura

- `GET /position?type=STOCK|FIIs&accountId=&page=&size=&sort=`
- `sort` aceita `asset.ticker` ou `account.name` (ex.: `sort=asset.ticker,asc`).
- Item confirmado: `{ "id": 2, "accountName": "RICO", "ticker": "BBDC4", "quantity": 10, "averagePrice": 14.00, "price": 14.34, "profitability": 2.43, "totalProfit": 3.40, "totalInvested": 140.00, "totalMarketValue": 143.40, "logoUrl": "https://icons.brapi.dev/icons/BBDC4.svg" }`. A UI usa `averagePrice`, `price`, `profitability`, `totalProfit`, `totalInvested` e `totalMarketValue` diretamente, sem recalcular. `profitability` já vem em porcentagem. `logoUrl`, `assetName` e `assetType` são opcionais.
- Colunas: Ativo, Corretora, Quantidade, Preço médio, Preço atual, Total investido, Valor de mercado, Resultado e Rentabilidade. Ganhos/perdas em `totalProfit` e `profitability` exibem sinal legível e cor por valor: negativo `text-danger`, positivo `text-emerald-700 dark:text-emerald-300`, zero `text-muted`. Valor ausente é `—`; zero é formatado como zero. Filtros, ordenação e paginação permanecem os existentes.

### 7.5 Dashboard

- `GET /dashboard/summary` → `{ "totalPatrimony": 264.0, "totalInvested": 300.0, "totalProfit": -36.0, "profitability": -13.64 }` (`profitability` já é porcentagem).
- `GET /dashboard/allocation` → `{ "totalPatrimony": 264.0, "items": [ { "category": "FIIs", "amount": 264.0 } ] }`. Percentuais são calculados no front.

### 7.6 Proventos (`/dividends`)

- A listagem usa `GET /dividends?accountId=&assetId=&type=&startDate=&endDate=&page=&size=&sort=` e espera um Page do Spring (`content`, `totalElements`, `totalPages`, `number`, `size`) com páginas 0-based. A ordenação padrão é `paymentDate,DESC`.
- Filtros disponíveis: corretora (`accountId`), ativo (`assetId`), tipo (`JCP`, `DIVIDEND`, `YIELD`) e período (`startDate`, `endDate`, em `yyyy-MM-dd`). A interface persiste os filtros na URL (`conta`, `ativo`, `ativoTicker`, `tipo`, `de`, `ate`) e volta à página 0 quando algum filtro muda.
- `POST /dividends` e `PUT /dividends/{id}` recebem `{ "accountId", "assetId", "type", "quantity", "unitAmount", "totalAmount", "paymentDate" }`. A data é enviada como `yyyy-MM-dd`; valores são decimais.
- `DELETE /dividends/{id}` exclui o registro.
- Tipos disponíveis: `JCP` e `DIVIDEND` para ações; `YIELD` para FIIs. A interface limita as opções pelo tipo do ativo quando esse dado vem no resultado do `AssetSearch`.
- A resposta usa os campos do corpo e, quando disponíveis, `accountName`, `ticker`, `assetName`, `assetType` e `logoUrl`. Sem os campos de identificação, a tela apresenta fallback por ID. O contrato foi informado pelo usuário; validar a integração CRUD com backend autenticado.
- A lista agrupa os resultados da página atual por mês/ano de `paymentDate`, preservando a ordem descendente da API. O subtotal “Total nesta página” soma apenas `totalAmount` dos itens desse grupo em `content`; filtros parciais e meses divididos entre páginas não representam o total mensal completo.

## 8. Padrões de UI e código (obrigatórios)

### 8.1 Visual
- **Identidade:** verde-floresta + sálvia sobre fundo frio claro (referência: tela de login com cartão arredondado, abas "Entrar | Criar conta" e título grande "Invista com intenção."). Referência de dashboard: sidebar escura, cards brancos, tabelas limpas, selos pálidos (Compra verde, Venda vermelho).
- **Nunca usar cores fixas** (hex/`blue-600`) em componentes. Use os tokens Tailwind ligados às variáveis de `index.css`: `bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `border-line`, `bg-soft`, `bg-brand`, `text-brand-text`, `text-danger`, `bg-sidebar-active`, e `--chart-1..6` para gráficos. Exceções semânticas já em uso: verde/vermelho de compra/venda e lucro/prejuízo, azul/violeta dos selos Ações/FIIs.
- Toda tela deve funcionar em **claro e escuro** e em **mobile** (tabelas com `overflow-x-auto` e colunas secundárias `hidden md:table-cell`).
- Cards: `rounded-2xl border border-line bg-surface`. Botões via `Button`; campos via `Field`/`SelectField`; modais via `Modal`.

### 8.2 Estados e acessibilidade
- Toda busca de dados tem **carregando** (skeleton `animate-pulse`), **erro** (`Alert` + "Tentar novamente") e **vazio** (ícone + texto + ação).
- Botões só com ícone têm `aria-label`; tabelas ordenáveis usam `aria-sort`; autocomplete segue o padrão `combobox/listbox`.
- Mensagens ao usuário via `useToast()` (`toast('Texto')` / `toast('Texto', 'error')`).

### 8.3 Padrão das telas de listagem
Replicar `features/assets/pages/Assets.jsx`, `features/transactions/pages/Transactions.jsx` e `features/portfolio/pages/Portfolio.jsx`:
1. **Filtros e paginação na URL** (`useSearchParams`, `replace: true`) para sobreviver a recarregar/voltar. Parâmetros: Ativos `ticker, tipo, page, size`; Transações `conta, ativo, ativoTicker, tipo, de, ate, page, size`; Carteira `tipo, conta, sort, page, size`.
2. Busca de texto com `useDebounce` (400 ms) e `AbortController` (ignorar `ERR_CANCELED`).
3. Tabela + `Pagination` (`@/components/ui`) no rodapé: itens por página **10 / 20 / 50** e navegação numerada (`‹ 1 2 3 4 5 … 33 ›`).
4. Mudar qualquer filtro/tamanho volta para a página 0.

### 8.4 Formatação (usar `utils/format.js`, nunca formatar à mão)
`formatCurrency` (R$), `formatDate` (dd/mm/aaaa), `formatPercent` (opção `sign`), `formatNumber`, `todayISO()`, `MASK` (valores ocultos).

### 8.5 Reaproveitar, não recriar
- Selecionar ativo em qualquer formulário: **`AssetSearch`** (`import { AssetSearch } from '@/features/assets'`) (`onSelect(asset)`, `clearOnSelect`, `type`, `invalid`). Devolve o objeto completo, incluindo `id`.
- Dados assíncronos simples: `useAsync(fn)` (**`fn` precisa ser uma referência estável**, ex.: método de um serviço ou `useCallback`).
- Logo do ativo: `AssetLogo`. Categoria: `TypeBadge`. Compra/Venda: `TransactionTypeBadge`.

### 8.6 Preferências persistidas no navegador
`investtrack-theme` (tema), `investtrack-hide-values` (ocultar valores), `investtrack-profile` (nome/e-mail do usuário). Nada sensível.

## 9. Como adicionar um novo módulo (checklist)

1. Criar `src/features/<modulo>/` com `services/<modulo>Service.js` (usa `api`), `pages/<Modulo>.jsx` (export default) e, se precisar, `components/` e `utils/`.
2. Construir a página seguindo o padrão de listagem (seção 8.3).
3. Registrar a rota em `src/routes/AppRoutes.jsx` com `lazy(() => import('@/features/<modulo>/pages/<Modulo>'))`, dentro de `ProtectedRoute` + `Layout`.
4. Adicionar o item em `links` e o título/subtítulo em `meta` no `components/layout/Layout.jsx` (remover de `soon` se estava lá).
5. Reaproveitar `@/components/ui`, `@/hooks`, `@/utils`; tratar carregando/erro/vazio; testar claro/escuro e mobile.
6. Mapear `fieldErrors` da API nos formulários e exibir erros com `parseApiError`.
7. Se outra feature precisar de algo deste módulo, exportar em `src/features/<modulo>/index.js` (e importar só por ele).
8. Atualizar este documento (contrato + rotas + status).

## 10. Status

### Concluído
- Landing pública modular com apresentação do produto, recursos implementados, prévias de demonstração com dados fictícios identificados, glossário, roadmap, FAQ e CTAs para cadastro/login.
- Autenticação (login, cadastro, refresh, logout, restauração de sessão).
- Dashboard: faixa de resumo (patrimônio, investido, resultado, ocultar valores) e **alocação em meia-lua**.
- Corretoras: listar, buscar, ordenar, criar, editar, ativar/desativar.
- Ativos: listagem com filtros, detalhe por ticker, busca global com autocomplete.
- Transações: listagem com filtros e paginação, criação, exclusão.
- Proventos: listagem paginada agrupada por mês com subtotal da página, cadastro, edição e exclusão.
- Minha carteira: posições com filtros, ordenação e os valores de mercado, resultado e rentabilidade retornados pela API.
- Tema claro/escuro, layout responsivo, identidade verde.

### Pendente (frontend)
- **Extratos** e **Configurações** (itens "Em breve" no menu). Calendário de proventos segue pendente.
- Blocos do dashboard do mockup original: Últimas Negociações, Proventos Recebidos (barras por mês), **Evolução Patrimonial** (linha, filtros 7D/1M/12M/Anos), Últimas Movimentações, Notificações, Insights, Mercado (Ibovespa, maiores altas/baixas) e chips de filtro por corretora ("Todas as contas / XP / ...").
- Detalhe do ativo com cotação, histórico e proventos (hoje mostra só cadastro).
- Tela de detalhe/visão geral da carteira ("Visão geral da carteira").

### Pendências combinadas com o backend
- DTO de **transações e posições**: incluir `assetName` e `assetType` (e `logoUrl` em posições) para exibir nome/categoria/logo.
- `@DateTimeFormat(iso = DateTimeFormat.ISO.DATE)` em `startDate`/`endDate` de `/transactions`; conferir o `search` (hoje não está na query JPQL) e usar `JOIN FETCH` do ativo/conta para evitar N+1.
- Conferir ordenação `account.name` em `/position`.
- JWT: incluir também `lastName` (e idealmente `email`); garantir que o **refresh** gere o token com as mesmas claims.
- Opcional: parâmetro `search` em `/assets` para buscar também por nome (hoje só ticker).

## 11. Fluxo de trabalho com Git (recomendado)

- Uma **branch por tarefa** (`feat/...`, `fix/...`), criada a partir da `main` atualizada. Nunca commitar direto na `main`; proteger a `main` exigindo PR e build.
- Commits pequenos que compilam; abrir **PR em rascunho** no início da tarefa.
- Antes de abrir/atualizar a PR: `npm run build` sem erros.
- Atualizar a seção 10 (Status) deste arquivo no último commit de cada tarefa.

## 12. Como pedir uma nova implementação (modelo)

Para cada novo módulo, informar ao agente:
1. **Endpoint(s)**: método, rota, parâmetros (path/query/body), exemplo real de JSON de resposta e de erro.
2. **Filtros e ordenação** permitidos; se é paginado.
3. **Telas desejadas** e prioridade (MVP vs. depois).
4. **Regras de negócio** (o que a API calcula e o que o front deve calcular).

Prompt inicial sugerido: *"Leia SPEC.md. Implemente <módulo> seguindo os padrões das seções 8 e 9, na branch <nome>, com commits pequenos. Endpoints e exemplos: <colar>."*
