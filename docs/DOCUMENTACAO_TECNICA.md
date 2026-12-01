# Documentação Técnica — GeoSphere (Hub do Conhecimento)

**Curso:** Técnico em Desenvolvimento de Sistemas — Módulo Conclusivo  
**Projeto:** GeoSphere — Plataforma Web e Mobile de Geografia para Vestibulares  
**Turma:** *[Preencher turma]*  
**Docente:** *[Preencher nome do docente]*  
**Integrantes do Grupo 5:**
1. *[Nome Completo — Integrante 1 — Banco de dados e integridade]*
2. *[Nome Completo — Integrante 2 — API e integração]*
3. *[Nome Completo — Integrante 3 — Web, deploy e domínio]*
4. *[Nome Completo — Integrante 4 — Mobile e integração]*
5. *[Nome Completo — Integrante 5 — Qualidade, testes e integração]*

**Versão:** 1.0.0  
**Data:** Dezembro/2026  

---

## Sumário
1. [Introdução](#1-introdução)
2. [Arquitetura da Solução](#2-arquitetura-da-solução)
3. [Modelagem do Banco de Dados (Supabase / PostgreSQL)](#3-modelagem-do-banco-de-dados-supabase--postgresql)
4. [Documentação da API REST](#4-documentação-da-api-rest)
5. [Interfaces Web e Mobile](#5-interfaces-web-e-mobile)
6. [Manual de Instalação e Execução Local](#6-manual-de-instalação-e-execução-local)
7. [Implantação em Produção (Supabase, Vercel e DNS/HTTPS)](#7-implantação-em-produção-supabase-vercel-e-dnshttps)
8. [Segurança da Informação](#8-segurança-da-informação)
9. [Qualidade e Testes de Usabilidade](#9-qualidade-e-testes-de-usabilidade)
10. [Conclusão e Registro de Contribuições Individuais](#10-conclusão-e-registro-de-contribuições-individuais)

---

## 1. Introdução

### 1.1 Problema e Público-Alvo
Estudantes que se preparam para vestibulares (ENEM, FUVEST, UNICAMP, UNESP) frequentemente encontram conteúdos de Geografia dispersos e sem ferramentas integradas de revisão rápida. O **GeoSphere** resolve esse problema centralizando questões comentadas, flashcards e materiais auxiliares em um ecossistema único acessível via navegador e smartphone.

### 1.2 Objetivo e Escopo
Evoluir o sistema anteriormente local para uma arquitetura distribuída em produção, composta por:
- Banco de dados gerenciado em nuvem (**Supabase / PostgreSQL**);
- API REST e aplicação Web hospedadas com CI/CD na **Vercel** sob **domínio personalizado com HTTPS/SSL**;
- Aplicativo multiplataforma em **React Native (Expo)** consumindo exclusivamente a API em produção;
- Validação de usabilidade com usuários reais nas plataformas Web e Mobile.

---

## 2. Arquitetura da Solução

```mermaid
flowchart LR
    Web["Aplicação Web (React + Vite)\nDomínio Personalizado HTTPS"] -->|HTTPS / REST JSON| API["API Backend (Node.js + Express)\nVercel Serverless"]
    Mobile["App Mobile (React Native + Expo)\nAndroid / iOS"] -->|HTTPS / REST JSON| API
    API -->|PostgreSQL SSL (DATABASE_URL)| DB["Banco de Dados Gerenciado\nSupabase (PostgreSQL + RLS)"]
```

### Responsabilidades
- **Frontend Web (`frontend/`):** Interface responsiva em React 19 + Vite + React Router + Axios, configurada via `VITE_API_URL`.
- **Aplicativo Mobile (`mobile/`):** Interface nativa/híbrida em React Native + Expo, configurada via `EXPO_PUBLIC_API_URL`, com autenticação JWT, listagem, detalhamento, cadastro/edição de questões e flashcards.
- **API Backend (`Backend/`):** Servidor Express 5 empacotado para Vercel Serverless (`vercel.json`), responsável por autenticação JWT, validação de payloads, regras de negócio e comunicação segura com o PostgreSQL.
- **Banco de Dados (`database/`):** PostgreSQL gerenciado no Supabase com integridade referencial, índices, views e Row Level Security (RLS).

---

## 3. Modelagem do Banco de Dados (Supabase / PostgreSQL)

### 3.1 Diagrama Entidade-Relacionamento (DER)

```mermaid
erDiagram
    categoria ||--o{ temas : possui
    categoria ||--o{ questoes : classifica
    categoria ||--o{ flashcards : agrupa
    categoria ||--o{ material_auxiliar : organiza
    vestibulares ||--o{ questoes : origina
    temas ||--o{ questoes : contextualiza
    questoes ||--|{ alternativas : contem

    categoria {
        serial id_categoria PK
        varchar nome UK
        text descricao
        timestamptz criado_em
    }
    vestibulares {
        serial id_vestibular PK
        varchar nomev UK
        varchar sigla UK
        timestamptz criado_em
    }
    temas {
        serial id_tema PK
        varchar nomet UK
        integer id_categoria FK
        timestamptz criado_em
    }
    questoes {
        serial id_questao PK
        integer id_categoria FK
        integer id_vestibular FK
        integer id_tema FK
        integer ano
        text pergunta
        text comentario
        timestamptz criado_em
        timestamptz atualizado_em
    }
    alternativas {
        serial id_alternativa PK
        integer id_questao FK
        text texto_alternativa
        boolean correta
    }
    flashcards {
        serial id_flashcard PK
        integer id_categoria FK
        text pergunta
        text resposta
        timestamptz criado_em
        timestamptz atualizado_em
    }
    material_auxiliar {
        serial id_material PK
        integer id_categoria FK
        varchar titulo
        varchar tipo
        text url
        text descricao
        timestamptz criado_em
    }
```

### 3.2 Dicionário de Dados Resumido
- **`categoria`**: Armazena as áreas da Geografia (`id_categoria` PK, `nome` NOT NULL UNIQUE com `CHECK >= 2` caracteres).
- **`vestibulares`**: Armazena as bancas (`id_vestibular` PK, `nomev` NOT NULL UNIQUE, `sigla` NOT NULL UNIQUE).
- **`temas`**: Subtemas vinculados a `categoria` (`id_tema` PK, `id_categoria` FK `ON DELETE RESTRICT`).
- **`questoes`**: Enunciados e comentários (`id_questao` PK, `id_categoria` FK, `id_vestibular` FK, `ano` com `CHECK 1980..2100`, `pergunta` NOT NULL `CHECK >= 10` caracteres).
- **`alternativas`**: Opções de cada questão (`id_alternativa` PK, `id_questao` FK `ON DELETE CASCADE`, `correta` BOOLEAN NOT NULL DEFAULT FALSE).
- **`flashcards`**: Cartões de revisão (`id_flashcard` PK, `id_categoria` FK, `pergunta` e `resposta` NOT NULL).
- **`material_auxiliar`**: Referências de estudo (`id_material` PK, `tipo` com `CHECK IN ('artigo','video','mapa','resumo','livro')`).

### 3.3 Scripts SQL e Estratégia de Migração
1. [`database/01_schema.sql`](../database/01_schema.sql): Tabelas, PKs, FKs, índices, triggers de `atualizado_em` e views (`questoes_vestibulares`, `view_material_auxiliar`).
2. [`database/02_rls.sql`](../database/02_rls.sql): Ativação de Row Level Security (RLS) e políticas de leitura pública / escrita restrita ao `service_role`.
3. [`database/03_seed.sql`](../database/03_seed.sql): Carga inicial idempotente com questões, alternativas, flashcards e materiais.

---

## 4. Documentação da API REST

| Método | Caminho | Autenticação | Finalidade | Códigos HTTP |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Pública | Verifica status da API e conexão com Supabase | `200`, `503` |
| `POST` | `/api/login` | Pública | Autentica usuário e retorna token JWT | `200`, `401`, `500` |
| `GET` | `/api/dashboard` | Bearer JWT | Valida sessão do usuário autenticado | `200`, `401` |
| `GET` | `/categorias` | Pública | Lista categorias disponíveis | `200`, `500` |
| `GET` | `/vestibulares` | Pública | Lista vestibulares disponíveis | `200`, `500` |
| `GET` | `/questoes-vestibulares` | Pública | Lista questões com alternativas e categorias | `200`, `500` |
| `GET` | `/questoes/:id` | Pública | Detalha uma questão específica por ID | `200`, `500` |
| `POST` | `/questoes` | Bearer JWT | Cadastra nova questão com alternativas | `201`, `400`, `401`, `500` |
| `PUT` | `/questoes/:id` | Bearer JWT | Atualiza questão existente e alternativas | `200`, `400`, `401`, `404`, `500` |
| `DELETE` | `/questoes/:id` | Bearer JWT | Remove questão por ID | `200`, `400`, `401`, `404`, `500` |
| `GET` | `/view-flashcards` | Pública | Lista flashcards agrupados por categoria | `200`, `500` |
| `POST` | `/flashcards` | Bearer JWT | Cadastra novo flashcard | `201`, `400`, `401`, `500` |
| `PUT` | `/flashcards/:id` | Bearer JWT | Atualiza flashcard existente | `200`, `400`, `401`, `404`, `500` |
| `DELETE` | `/flashcards/:id` | Bearer JWT | Remove flashcard por ID | `200`, `400`, `401`, `404`, `500` |

### Exemplo de Requisição e Resposta (`POST /questoes`)
```json
// Request (Header: Authorization: Bearer <token>)
{
  "id_categoria": 2,
  "id_vestibular": 1,
  "ano": 2024,
  "pergunta": "Qual fator climático exerce maior influência na amplitude térmica diária de áreas desérticas?",
  "comentario": "A baixa umidade do ar reduz a retenção de calor na atmosfera durante a noite.",
  "alternativas": [
    { "texto_alternativa": "Baixa umidade relativa do ar.", "correta": true },
    { "texto_alternativa": "Elevada maritimidade.", "correta": false }
  ]
}
```

---

## 5. Interfaces Web e Mobile

### 5.1 Aplicação Web (`frontend/`)
- **Login (`/login`):** Autenticação via JWT com armazenamento em `localStorage`.
- **Home (`/home`):** Página inicial e navegação para módulos de estudo.
- **Banco de Questões (`/questoes`):** Listagem dinâmica com filtro textual em tempo real.
- **Detalhe da Questão (`/questoes/:id`):** Resolução interativa com gabarito e explicação.
- **Flashcards (`/flashcards`):** Cartões interativos para revisão por categoria ou palavra-chave.

### 5.2 Aplicativo Mobile (`mobile/`)
- **Login:** Validação de campos, feedback de carregamento e exibição da URL da API conectada.
- **Questões:** Listagem com busca, pull-to-refresh (`RefreshControl`), `ActivityIndicator`, tratamento de erro de rede com botão **Tentar novamente** e botão `+` para cadastro.
- **Detalhe da Questão:** Resolução interativa com feedback imediato e botões de **Editar** e **Excluir**.
- **Cadastro/Edição de Questão:** Formulário com seleção de categoria e vestibular, validação de enunciado (mínimo 10 caracteres) e alternativas (mínimo 2 preenchidas e 1 correta).
- **Flashcards & Perfil:** Revisão interativa com toque para virar cartão e gestão de sessão (logout).

---

## 6. Manual de Instalação e Execução Local

### Pré-requisitos
- Node.js `>= 20.x` e npm `>= 10.x`
- Conta no Supabase (ou PostgreSQL 15+ local)
- Expo Go instalado no smartphone (ou emulador Android/iOS) para testar o Mobile

### Passo a passo
1. **Banco de Dados:** Execute `database/01_schema.sql`, `database/02_rls.sql` e `database/03_seed.sql` no SQL Editor do Supabase.
2. **Backend:**
   ```bash
   cd Backend
   cp .env.example .env
   # Preencha DATABASE_URL, JWT_SECRET, AUTH_USER e AUTH_PASSWORD no .env
   npm install
   npm run dev
   ```
3. **Frontend Web:**
   ```bash
   cd frontend
   cp .env.example .env
   # Defina VITE_API_URL=http://localhost:3000 para testes locais
   npm install
   npm run dev
   ```
4. **Aplicativo Mobile:**
   ```bash
   cd mobile
   cp .env.example .env
   # Defina EXPO_PUBLIC_API_URL=https://api.seudominio.com.br
   npm install
   npx expo start
   ```

---

## 7. Implantação em Produção (Supabase, Vercel e DNS/HTTPS)

Consulte o guia detalhado passo a passo em [`docs/GUIA_IMPLANTACAO.md`](./GUIA_IMPLANTACAO.md).

---

## 8. Segurança da Informação

- **Proteção de Credenciais:** Arquivos `.env` são ignorados pelo `.gitignore` raiz e não são versionados no GitHub. Apenas `.env.example` com valores fictícios é mantido no repositório.
- **Conexão com Banco:** Conexão criptografada via SSL (`ssl: { rejectUnauthorized: false }`) usando `DATABASE_URL` configurada exclusivamente nas variáveis de ambiente da Vercel.
- **Controle de Acesso:** Rotas de escrita (`POST`, `PUT`, `DELETE`) exigem token JWT válido via `authMiddleware`. Políticas RLS no Supabase restringem alterações diretas ao `service_role`.

---

## 9. Qualidade e Testes de Usabilidade

Os testes de usabilidade com participantes externos nas plataformas Web e Mobile estão documentados em [`docs/RELATORIO_USABILIDADE.md`](./RELATORIO_USABILIDADE.md).

---

## 10. Conclusão e Registro de Contribuições Individuais

### Registro Individual Obrigatório

| Aluno / @GitHub | Tarefas e Commits | PRs / Revisões | Docs e Testes |
| :--- | :--- | :--- | :--- |
| Integrante 1 (`@usuario1`) | *[Link / contagem]* | *[Links]* | *[Seções / evidências]* |
| Integrante 2 (`@usuario2`) | *[Link / contagem]* | *[Links]* | *[Seções / evidências]* |
| Integrante 3 (`@usuario3`) | *[Link / contagem]* | *[Links]* | *[Seções / evidências]* |
| Integrante 4 (`@usuario4`) | *[Link / contagem]* | *[Links]* | *[Seções / evidências]* |
| Integrante 5 (`@usuario5`) | *[Link / contagem]* | *[Links]* | *[Seções / evidências]* |
