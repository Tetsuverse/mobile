# TETSUVERSE MOBILE — Official Companion App (Android & iOS)

[![Mobile CI Quality Gate](https://github.com)](https://github.com)
[![Expo SDK](https://shields.io)](https://expo.dev)
[![Web Portal](https://shields.io)](https://vercel.app)

Aplicativo mobile oficial (Companion App) da publisher **Tetsuverse** (*Tetsu* / 鉄 = ferro, metal forjado). Construído para oferecer aos jogadores acesso nativo ao catálogo da publisher (**Bestial**), ao manifesto técnico *Engine First* e à gestão sincronizada da identidade única **Tetsu ID** diretamente pelo smartphone.

---

## Destaques de Arquitetura Mobile

*   **Autenticação Persistente & Armazenamento Seguro (`CrossPlatformStorage`):** Sessões JWT gerenciadas pelo **Supabase Auth** com persistência criptografada via **`expo-secure-store`** em dispositivos nativos (Android/iOS) e fallback seguro para Web/SSR.
*   **Navegação Nativa & Safe Area Adaptativa:** Estrutura baseada em arquivos com **Expo Router**, utilizando `useSafeAreaInsets` para respeitar barras de gestos e botões virtuais do Android, além de sincronização em tempo real (`onAuthStateChange`) do avatar e codinome do jogador na barra de abas.
*   **Upload & Recorte Nativo de Avatar:** Integração com **`expo-image-picker`** para seleção na galeria com recorte quadrado nativo (`1:1`) e upload direto via `ArrayBuffer` para o bucket `avatars` no **Supabase Storage**.
*   **Over-The-Air Updates (EAS Update):** Suporte nativo via **`expo-updates`** para distribuição instantânea de atualizações de interface e regras de negócio no canal `preview` sem exigir reinstalação de `.apk`.
*   **Quality Gate Automatizado (CI/CD):** Esteira no **GitHub Actions** validando **ESLint**, **TypeScript (`tsc`)** e **Testes Unitários (Jest + React Native Testing Library)** antes de cada merge na `main`.

---

## Stack Tecnológica

*   **Core & Roteamento:** React Native, Expo, Expo Router, TypeScript (Strict Mode)
*   **Recursos Nativos:** `expo-secure-store`, `expo-image-picker`, `expo-web-browser`, `expo-updates`, `react-native-safe-area-context`
*   **Backend & Storage:** Supabase (PostgreSQL, Row Level Security, Auth & Storage Buckets)
*   **Testes & Build:** Jest (`jest-expo`), React Native Testing Library, EAS Build & EAS Update

---

## Como Rodar Localmente

1. **Clone o repositório e instale as dependências:**
   ```bash
   git clone https://github.com
   cd mobile
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz do projeto com as credenciais do Supabase:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
   ```

3. **Inicie o servidor Metro / Expo:**
   ```bash
   npx expo start
   ```
   Escaneie o QR Code com o aplicativo **Expo Go** (Android/iOS).

### Scripts & Comandos Úteis
*   `npm run lint` — Executa a análise estática do código (Expo ESLint).
*   `npm run typecheck` — Valida a tipagem TypeScript em todo o projeto.
*   `npm run test` — Executa a suíte de testes unitários com Jest.
*   `eas build -p android --profile preview` — Gera um pacote `.apk` instalável na nuvem.
*   `eas update --branch preview --message "feat: update"` — Publica uma atualização OTA instantânea.


## Download & Demonstração Ao Vivo
*   **[Baixar APK Android (EAS Build)] https://expo.dev/accounts/tetsuverse/projects/tetsuverse-mobile/builds/a9befa11-4f8a-4c3d-86f6-d1fa884af0b7** — Instalador direto para dispositivos Android.
*   **[Acessar Portal Web](https://site-omega-seven-15.vercel.app/)** — Versão web conectada ao mesmo ecossistema `Tetsu ID`.