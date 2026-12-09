# InvestTrack Web

React + JavaScript + Tailwind + Axios. Módulos atuais: autenticação (login/cadastro) e Corretoras (accounts).

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
```

O Vite faz proxy de `/api` para `http://localhost:8080` e remove o header `Origin` na ida (veja `vite.config.js`), para o Spring não responder 403 "Invalid CORS request".
Em produção, defina `VITE_API_URL` (veja `.env.example`) e libere CORS com credenciais (`allowCredentials(true)` e origem explícita) no Spring.

## Estrutura (por feature)

```
src/
  routes/       AppRoutes (rotas com lazy loading), RouteGuards
  components/   ui/ (Button, Field, Modal, Pagination...), layout/Layout
  context/      Auth, Theme, Toast
  hooks/        useAsync, useDebounce
  services/     api.js (Axios + interceptors)
  utils/        errors, format, jwt
  features/     auth, dashboard, portfolio, accounts, assets, transactions
                (cada uma com components/, pages/, services/ e utils/ conforme necessário)
```

Alias `@` = `src/`. Entre features, importe só pelo `index.js` da feature. Detalhes em `docs/SPEC.md`.

## Premissas a confirmar

- Autenticação em `/auth/login`, `/auth/register`, `/auth/refresh` e `/auth/logout`. `login` e `refresh` retornam `{ "accessToken": "..." }`.
- O DTO de corretora tem `id`, `name`, `description` e um booleano `active` (ajuste `isAccountActive` em `accountService.js`).
- O JWT traz e-mail/nome nas claims (`email`, `firstName`, `lastName`); senão o app usa o e-mail digitado.
- Token expirado responde **401** (o refresh automático só dispara em 401).
- Ordenação enviada como `sort=name,asc|desc`.
- `/dashboard/summary` e `/dashboard/allocation` seguem os JSONs combinados; `profitability` já vem em porcentagem (ex.: -13.64).
- Os percentuais da alocação são calculados no front (`amount / soma dos itens`).
- Ativos: `GET /assets?ticker=&type=&page=&size=` (global, somente leitura). O parâmetro `type` envia `STOCK` ou `FIIs` (ver `utils/assets.js`).
- O DTO de ativo traz `id`. As rotas usam o ticker (`/ativos/:ticker`) e o detalhe vem de `GET /assets/ticker/{ticker}` (404 => "Ativo não encontrado").
- `AssetSearch` (components) é o autocomplete reutilizável: busca global no topo e, depois, o campo de ativo nas transações.
- Transações: `POST/GET /transactions`, `GET /transactions/{id}`, `DELETE /transactions/{id}`; `type` = `BUYING` | `SELLING`; datas enviadas como `yyyy-MM-dd`.
- A listagem exibe logo/ticker/nome/categoria do ativo se o DTO trouxer `assetTicker`, `assetName`, `assetType`, `assetLogoUrl` (ou um objeto `asset`); o nome da corretora vem de `accountName` ou, se ausente, da lista de corretoras.

- Identidade visual: paleta verde definida por variáveis CSS em `src/index.css` (claro e escuro); a troca de cores é feita só lá.
- Minha carteira: `GET /position?type=&accountId=&sort=asset.ticker,asc|account.name,asc` (somente leitura). DTO confirmado: `id`, `accountName`, `ticker`, `quantity`, `averagePrice`, `price`, `profitability`, `totalProfit`, `totalInvested`, `totalMarketValue`, `logoUrl`. A tela usa diretamente os valores monetários e percentuais retornados; campos ausentes aparecem como `—`, e ganhos/perdas exibem sinal e cor sem depender apenas dela. Logo, nome e tipo do ativo continuam opcionais.
- O nome do usuário vem das claims do JWT (`email`, `firstName`, `lastName`). Sem elas, o app usa o perfil guardado no login/cadastro; o ideal é o backend incluir essas claims (ou expor um `GET /users/me`).
