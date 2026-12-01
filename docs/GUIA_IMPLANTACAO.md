# Guia de Implantação em Produção — Supabase, Vercel, Domínio e Mobile

Este guia descreve os passos práticos para publicar o **GeoSphere** em ambiente de produção.

---

## 1. Provisionamento do Banco de Dados no Supabase
1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto (região recomendada: `South America (São Paulo) - sa-east-1`).
2. No menu **SQL Editor**, execute os scripts na seguinte ordem:
   - `database/01_schema.sql`
   - `database/02_rls.sql`
   - `database/03_seed.sql`
3. Em **Project Settings → Database → Connection string (URI)**, copie a string no modo **Transaction Pooler** (porta `6543`) para usar como `DATABASE_URL`.
4. Em **Project Settings → API**, anote `Project URL` (`SUPABASE_URL`) e a chave `anon` / `service_role` (`SUPABASE_KEY`).

---

## 2. Deploy do Backend (API) na Vercel
1. No painel da Vercel, clique em **Add New → Project** e importe o repositório `GeoSphere-Grupo5`.
2. Em **Root Directory**, selecione `Backend`.
3. Configure as variáveis de ambiente (**Settings → Environment Variables**):
   - `DATABASE_URL` = string de conexão do Supabase
   - `SUPABASE_URL` = URL do projeto Supabase
   - `SUPABASE_KEY` = chave do Supabase
   - `JWT_SECRET` = chave secreta forte e aleatória
   - `AUTH_USER` = e-mail do administrador
   - `AUTH_PASSWORD` = senha do administrador
   - `NODE_ENV` = `production`
   - `CORS_ORIGIN` = `*` (ou URL do domínio web, ex.: `https://geosphere.com.br`)
4. Faça o deploy e teste `https://<sua-api>.vercel.app/api/health` (deve retornar `"database": "connected"`).

---

## 3. Deploy do Frontend Web na Vercel
1. Crie um segundo projeto na Vercel importando o mesmo repositório.
2. Em **Root Directory**, selecione `frontend`.
3. O framework **Vite** será detectado automaticamente (`npm run build` → `dist`).
4. Em **Environment Variables**, adicione:
   - `VITE_API_URL` = URL de produção da API com domínio próprio (ex.: `https://api.seudominio.com.br`)
5. Faça o deploy e valide o acesso externo.

---

## 4. Domínio Personalizado, DNS e SSL/HTTPS
1. Registre um domínio próprio (ex.: Registro.br, Namecheap com GitHub Student Developer Pack, GoDaddy).
2. No projeto **Frontend** da Vercel (**Settings → Domains**), adicione o domínio raiz (ex.: `seudominio.com.br` e `www.seudominio.com.br`).
3. No projeto **Backend** da Vercel (**Settings → Domains**), adicione o subdomínio da API (ex.: `api.seudominio.com.br`).
4. No painel de DNS do provedor de domínio, configure os registros exatamente conforme indicado pela Vercel:
   - Registro `A` para `@` apontando para o IP da Vercel (ex.: `76.76.21.21`).
   - Registro `CNAME` para `www` e `api` apontando para `cname.vercel-dns.com`.
5. Aguarde a propagação DNS (recomenda-se fazer com pelo menos 24h de antecedência) e confirme na Vercel que o certificado **SSL/HTTPS** foi provisionado automaticamente.

---

## 5. Configuração do Aplicativo Mobile (React Native / Expo)
1. No diretório `mobile/`, crie o arquivo `.env` a partir de `.env.example`:
   ```env
   EXPO_PUBLIC_API_URL=https://api.seudominio.com.br
   ```
2. Instale as dependências e inicie o Expo:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
3. Leia o QR Code no aplicativo **Expo Go** (Android/iOS) ou gere o APK via EAS Build (`npx eas build -p android --profile preview`).
