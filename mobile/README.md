# GeoSphere — Aplicativo Mobile (React Native / Expo)

Aplicativo multiplataforma (Android / iOS) desenvolvido com React Native e Expo, consumindo a API em produção via HTTPS.

## Funcionalidades
- Login/Logout com persistência de sessão via `AsyncStorage` e token JWT.
- Listagem dinâmica de questões de vestibulares e flashcards com busca e *pull-to-refresh*.
- Tela de detalhes da questão com resolução interativa e comentário explicativo.
- Formulário de cadastro e edição de questões com validação de campos.
- Tratamento de estados de carregamento (`ActivityIndicator`), estados vazios e falhas de rede com opção de nova tentativa.

## Como Executar

```bash
cd mobile
cp .env.example .env
# Configure EXPO_PUBLIC_API_URL apontando para a API em produção (ex.: https://api.seudominio.com.br)
npm install
npx expo start
```

> **Nota sobre entrega:** Caso o docente exija o aplicativo Mobile em um repositório GitHub separado, o conteúdo desta pasta `mobile/` é autocontido e pode ser publicado diretamente como repositório independente (`geosphere-mobile`), mantendo o vínculo com a [Documentação Técnica](../docs/DOCUMENTACAO_TECNICA.md).
