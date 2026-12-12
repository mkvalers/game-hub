# Game Hub Agent Guide

## Project workflow

- Install dependencies with `npm install` and start local development with `npm run dev`.
- Run `npm run lint` after source changes, and `npm test` (Vitest) after changing logic that has tests.
- Run `npm run build` before considering a change complete; it runs TypeScript checking and the Vite production build.
- Use the setup, environment variables, and feature overview in [README.md](README.md) as the source of truth, and the domain terms in [GLOSSARY.md](GLOSSARY.md) for names.

## Architecture

Code is grouped by feature. Each feature folder holds its own `components/`, `hooks/`, `entities/`, `stores/` and `services/`.

- `src/main.tsx` owns application providers: Chakra UI, TanStack React Query, and React Router.
- `src/routes.tsx` defines the two routed views: the home page and `/games/:slug`, both under `src/pages/Layout.tsx`. App-shell pieces (`NavBar`, `Aside`) live in `src/layout/`.
- `src/features/games/`: browsing the catalog. RAWG data flows through `src/shared/services/http-service.ts` and hooks in `features/games/hooks/`; `useGames.ts` owns the infinite game list and `useGame.ts` owns game details. Game filters live in `stores/useGameQueryStore.ts`; sort options are the `SORT_ORDERS` entity. Other features read already-loaded games through `services/cached-games.ts` instead of walking the `["games"]` query cache themselves.
- `src/features/chat/`: the assistant.
  - `services/conversation-repository.ts` (Dexie) is the single source of truth for conversations and messages; components read it live via `hooks/useConversationMessages.ts`.
  - `stores/useChatStore.ts` holds UI state only (drawer open, active conversation, loading).
  - `hooks/useChat.ts` orchestrates a turn using `services/chat-context.ts` (builds the Chat Context), `services/chat-request.ts` (pure: history → request, unit-tested) and `services/chat-client.ts` (HTTP).
  - `chat-contract.ts` defines the `/api/chat` request/response types shared by client and server.
- `api/chat.ts` is the only `/api/chat` implementation and owns the system prompt. Vercel serves it in production; `vite.config.ts` calls the same handler in dev. It may import from `src/` only with `import type`.
- `src/shared/` holds feature-agnostic code: the HTTP service, image helpers, generic hooks, shared components and Chakra `ui/` snippets.
- Prefer the existing Chakra UI components and React Icons patterns. In `src/`, import across folders with the `@/*` alias and siblings with `./`; ESLint rejects `../`. Use relative imports in `api/`.
- Types and domain constants belong in `entities/`; never import a type from a component.

## Data and security

- RAWG configuration uses `VITE_RAWG_API_BASE_URL` and `VITE_RAWG_API_KEY`; these are client-side Vite variables and must not contain server-only secrets.
- `DEEPSEEK_API_KEY` is server-only and is consumed by `api/chat.ts`; never move it into `src/` or a `VITE_` variable.
- Preserve React Query query keys and pagination behavior when changing game fetching, and preserve Dexie schema compatibility when changing chat persistence.
- Keep the chat assistant scoped to game-related topics and preserve its `[[Game Title]]` linking convention unless the UI and API contract are changed together.

## Change guidelines

- Make focused changes within the owning page, component, hook, store, or service instead of duplicating fetching or state logic.
- Preserve strict TypeScript and existing public component/service APIs unless the feature requires a coordinated change.
- Do not commit secrets or `.env` files. Update [README.md](README.md) when setup or runtime behavior changes.
