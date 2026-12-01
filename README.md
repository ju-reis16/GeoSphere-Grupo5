# GeoSphere — Hub do Conhecimento (Grupo 5)

Plataforma educacional Web e Mobile para estudo de Geografia voltada a vestibulares (ENEM, FUVEST, UNICAMP, UNESP), evoluída para arquitetura distribuída em nuvem.

## Estrutura do Projeto

- [`Backend/`](./Backend/README.md) — API REST em Node.js + Express configurada para Vercel Serverless e PostgreSQL/Supabase.
- [`frontend/`](./frontend/README.md) — Aplicação Web em React + Vite hospedada na Vercel.
- [`mobile/`](./mobile/README.md) — Aplicativo multiplataforma em React Native (Expo) consumidor da API em produção.
- [`database/`](./database/01_schema.sql) — Scripts SQL de criação, RLS e dados iniciais para o Supabase.
- [`docs/`](./docs/DOCUMENTACAO_TECNICA.md) — Documentação técnica consolidada, guia de implantação e relatório de usabilidade.

## Documentação Consolidada

- **[Documentação Técnica Completa](./docs/DOCUMENTACAO_TECNICA.md)**
- **[Guia de Implantação (Supabase, Vercel, DNS e Mobile)](./docs/GUIA_IMPLANTACAO.md)**
- **[Relatório de Testes de Usabilidade](./docs/RELATORIO_USABILIDADE.md)**

## Execução Rápida

1. Configure o banco no Supabase executando os scripts em `database/`.
2. Copie `.env.example` para `.env` em `Backend/`, `frontend/` e `mobile/` (nunca versione arquivos `.env`).
3. Instale e execute cada módulo conforme as instruções nos respectivos READMEs.
