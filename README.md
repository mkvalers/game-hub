<div align="center">

# 🎮 Game Hub

A game discovery web app powered by RAWG API with an AI chat assistant.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Chakra UI](https://img.shields.io/badge/Chakra_UI-v3-319795?logo=chakraui&logoColor=white)](https://chakra-ui.com)

[Live Demo](https://game-hub-mkv.vercel.app/)

</div>

---

## Features

- Search games by title
- Filter by genre and platform
- Sort by relevance, date, name, critic score, or user rating
- Infinite scroll with skeleton loading
- Light/dark mode
- Responsive design
- AI chat assistant — game recommendations, clickable game names that populate the search bar
- Persistent conversations — survive page refresh via IndexedDB

## Tech Stack

| Technology | Usage |
|---|---|
| React 18 | UI components, hooks |
| TypeScript | Type safety |
| Vite | Dev server, builds |
| Chakra UI v3 | Accessible components, theming |
| Zustand v5 | Client state (game filters, chat UI) |
| TanStack React Query | Server state, caching, infinite scroll |
| Axios | RAWG API client |
| DeepSeek API | AI chat |
| Dexie | IndexedDB (conversations) |
| React Router v6 | Routing |
| Vitest | Unit tests |

## Getting Started

```bash
git clone https://github.com/mkvalers/game-hub.git
cd game-hub
npm install
```

Create a `.env` file:

```env
VITE_RAWG_API_KEY=your_rawg_api_key_here
VITE_RAWG_API_BASE_URL=https://api.rawg.io/api
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

Get API keys from [RAWG](https://rawg.io/apidocs) and [DeepSeek](https://platform.deepseek.com/api_keys).

```bash
npm run dev
```

For production on Vercel, add `DEEPSEEK_API_KEY` to the project's environment variables. The API function deploys automatically.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Type-check and build |
| `npm run preview` | Preview production build |
| `npm run lint` | Lint `src/` and `api/` with ESLint |
| `npm test` | Run unit tests with Vitest |

## Project Structure

```
api/chat.ts          /api/chat handler (Vercel in production, Vite middleware in dev)
src/
  features/
    games/           catalog browsing: components, hooks, entities, filter store
    chat/            AI assistant: components, hooks, store, Dexie repository, API contract
  shared/            HTTP service, generic hooks and components, Chakra UI snippets
  layout/            app shell (NavBar, Aside)
  pages/             routed pages and the root Layout
GLOSSARY.md          domain terms used across the code
```

## License

MIT
