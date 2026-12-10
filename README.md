# ChatDoc — Sales Insights AI Client

Angular chat client (ChatGPT-style UI) for the Personal-Agent backend.
This is a **separate client repository**. The backend lives in its own repo:
[PrathapAllu/Personal-Agent](https://github.com/PrathapAllu/Personal-Agent).
The two connect later through an HTTP API — the way enterprise frontend and
backend services are normally split.

> **Current step: static page only.** Mock data, no API calls, no agent
> connection, no streaming yet — by design. See `UI_PROJECT.md` for the
> roadmap, decisions, and completion log.

## Status

| Area | State |
| --- | --- |
| Static chat layout (sidebar, header, messages, composer, empty state) | Done (mock data) |
| Component split (sidebar / message list / composer) | Planned — Phase 2 |
| FastAPI backend layer (in Personal-Agent repo) | Planned — Phase 3 |
| Agent connection + streaming responses | Planned — Phases 4–5 |
| Uploads and session persistence | Planned — Phase 6 |

## Two-repo architecture

```text
ChatDoc (this repo, Angular client)          Personal-Agent (backend repo)
  src/app/...  --HTTP/streaming (future)-->    FastAPI (future)
                                              app/agent.py  run_agent(question, thread_id)
                                                |-- RAG document search + citations
                                                |-- MCP sales tools
```

## Prerequisites

- Node.js LTS + npm (this machine: Node v26.15.0 / npm 11.21.3)
- The Personal-Agent backend repo cloned separately when API phases begin.
  Today the backend runs as a CLI app; the static UI needs no backend running.

## Getting started

```bash
npm install   # first time only
npm start     # ng serve -> http://localhost:4200/
npm run build # production build into dist/
```

## Project structure

```text
src/
  main.ts                  Bootstrap: starts the Angular app
  index.html               Page shell + <title>
  styles.css               Global styles + design tokens (CSS variables)
  app/
    app.ts                 Root component. Local UI state only (signals)
    app.html               Page layout: sidebar, header, messages, composer
    app.css                Layout/styles for the page above
    app.config.ts          App providers (backend wiring goes here later)
    models/chat.models.ts  TypeScript contracts: ChatSession, ChatMessage, citations
    data/mock-data.ts      TEMPORARY mock chats/prompts (replaced by API later)
```

## Mentor notes — enterprise habits being practiced here

1. **Separate repos, clear boundary:** client here, backend in Personal-Agent.
   They communicate through a future API contract, never shared folders or code.
2. **Contract first:** types in `models/` describe the data before any API exists.
3. **Mock, then integrate:** `data/mock-data.ts` lets us review the design early.
   Later, API responses replace this file; templates stay almost unchanged.
4. **Local vs server state:** signals here hold only UI state (selected chat,
   sidebar open, typed-but-unsent text). Real conversation state comes from the backend.
5. **One small step at a time:** this step stops at "the page builds and looks right."

## Intentionally not done yet

- No HTTP calls to FastAPI / the LangGraph agent
- No token streaming, stop/regenerate, or real send behavior (Ask button is disabled)
- No file upload/indexing
- No real session creation/persistence
- No `environment.ts` / API service yet — planned for the integration phase
