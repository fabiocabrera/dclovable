# Domus Capital

Aplicação React + Vite para análise e simulação financeira de arremate de imóveis de leilão.

## Desenvolvimento local

```bash
npm install
npm run dev
```

Ambiente local padrão: `http://127.0.0.1:8080`

## Build de produção

```bash
npm run build
```

Saída estática: `dist/`

## Cloudflare Pages

Este projeto está preparado para deploy em **Cloudflare Pages** como site estático, sem uso de Workers.

Configuração recomendada no painel do Cloudflare Pages:

- Framework preset: `Vite`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Node.js version: `20`

Como a aplicação usa React Router no navegador, o arquivo [`public/_redirects`](./public/_redirects) garante fallback de SPA para `index.html`.

Importante:

- usar **Pages**
- não usar **Workers & Pages**
- não é necessário `wrangler.toml` para este deploy

## Qualidade

Validações disponíveis:

```bash
npm run build
npm run test
npm run lint
```
