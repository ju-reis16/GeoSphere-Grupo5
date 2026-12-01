# GeoSphere — Backend API

API REST desenvolvida em Node.js + Express 5 com autenticação JWT e persistência em PostgreSQL (Supabase).

## Configuração Local

```bash
cd Backend
cp .env.example .env
# Preencha DATABASE_URL (ou DB_HOST/DB_USER/DB_PASSWORD/DB_NAME), JWT_SECRET, AUTH_USER e AUTH_PASSWORD
npm install
npm run dev
```

## Deploy na Vercel

O arquivo `vercel.json` configura o roteamento serverless para `server.js`. Configure as variáveis `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_KEY`, `JWT_SECRET`, `AUTH_USER`, `AUTH_PASSWORD`, `NODE_ENV=production` e `CORS_ORIGIN` diretamente no painel da Vercel.

Para arquitetura completa e tabela de endpoints, consulte a [Documentação Técnica](../docs/DOCUMENTACAO_TECNICA.md).
