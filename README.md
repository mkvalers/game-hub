<div align="center">

# 🎮 Game Hub

A game discovery web app powered by the RAWG API, with an AI chat assistant.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Chakra UI](https://img.shields.io/badge/Chakra_UI-v3-319795?logo=chakraui&logoColor=white)](https://chakra-ui.com)
[![DeepSeek](https://img.shields.io/badge/DeepSeek-AI-4D6BFE?logo=openai&logoColor=white)](https://deepseek.com)

[Live Demo](https://game-hub-mkv.vercel.app/)

</div>

---

## ✨ Features

- 🔍 Search games by title via the RAWG API
- 🗂️ Filter by genre and platform
- ↕️ Sort by relevance, date, name, popularity, or rating
- 🌗 Light/dark mode toggle
- ♾️ Infinite scroll with skeleton loading
- 📱 Responsive design — mobile-first
- 🤖 **AI Chat Assistant** — ask about games, get recommendations, click names to search
- 🔗 Clickable game names in chat responses — populates the search bar
- 💾 Persistent conversations via IndexedDB — survive page refresh
- ⌨️ Keyboard shortcuts — `Enter` to send, `Escape` to close chat

---

## 🛠️ Tech Stack

| Technology               | Usage                                                     |
| ------------------------ | --------------------------------------------------------- |
| **React 18**             | UI components and hooks-based architecture                |
| **TypeScript**           | End-to-end type safety                                    |
| **Vite**                 | Dev server, HMR, and production builds                    |
| **Chakra UI v3**         | Accessible UI components and dark/light theming           |
| **Zustand v5**           | Global state for game filters and chat UI                 |
| **TanStack React Query** | Server state, caching, infinite scroll, RAG data source   |
| **Axios**                | HTTP client for RAWG API                                  |
| **DeepSeek API**         | AI chat responses via serverless function proxy           |
| **Dexie**                | IndexedDB wrapper for persisting chat conversations       |
| **React Router v6**      | Client-side routing for home and game detail pages        |
| **lodash**               | Debounced search input                                    |
| **react-infinite-scroll**| Infinite pagination                                       |
| **react-icons**          | Icon library                                              |

---

## 🏗️ Architecture

```
┌─ Client (Vite SPA) ─────────────────────────────────┐
│                                                      │
│  React Router ───────────────────────────────────┐   │
│  │  /              →  HomePage (GameGrid)        │   │
│  │  /games/:slug   →  GameDetailPage             │   │
│  └───────────────────────────────────────────────┘   │
│                                                      │
│  State Management                                   │
│  ├─ Zustand (gameQuery, chatStore)                  │
│  ├─ React Query (games, genres, platforms cache)    │
│  └─ IndexedDB (chat conversations)                  │
│                                                      │
│  Chat Flow                                          │
│  ├─ ChatTrigger → toggleDrawer()                    │
│  ├─ ChatDrawer → fixed panel overlay                │
│  ├─ ChatMessageList → renders with clickable names  │
│  └─ ChatInput → send() → useChat hook               │
│                                                      │
└──────────────────────────────────────────────────────┘
                         │ POST /api/chat
                         ▼
┌─ Vercel Serverless Function ────────────────────────┐
│  api/chat.ts                                        │
│  ├─ Reads DEEPSEEK_API_KEY from env                 │
│  ├─ Injects system prompt + RAG context             │
│  └─ Proxies to DeepSeek API                         │
└──────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

```bash
git clone https://github.com/mkvalers/game-hub.git
cd game-hub
npm install
```

Create a `.env` file at the project root:

```env
VITE_RAWG_API_KEY=your_rawg_api_key_here
VITE_RAWG_API_BASE_URL=https://api.rawg.io/api
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

Find your RAWG API key at [rawg.io/apidocs](https://rawg.io/apidocs) and your DeepSeek API key at [platform.deepseek.com](https://platform.deepseek.com/api_keys).

Then run:

```bash
npm run dev
```

The app starts at `http://localhost:5173`. The `/api/chat` endpoint is handled by a Vite plugin in dev mode — no separate server needed.

### Production (Vercel)

Set `DEEPSEEK_API_KEY` in your Vercel project's **Environment Variables** dashboard. The `api/chat.ts` serverless function auto-deploys alongside the Vite SPA. No additional configuration required.

---

## 📜 Scripts

| Command           | Description                         |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start dev server with API proxy     |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview production build            |
| `npm run lint`    | Lint with ESLint                    |

---

## 📄 License

MIT
