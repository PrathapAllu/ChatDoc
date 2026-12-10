# ChatDoc — Sales Insights AI Client

Angular chat client (ChatGPT-style UI) for the Personal-Agent backend.
This is a **separate client repository**. The backend lives in its own repo:
[PrathapAllu/Personal-Agent](https://github.com/PrathapAllu/Personal-Agent).
The two connect through an HTTP/SSE API — the way enterprise frontend and
backend services are normally split.

> **Current step: live streaming wired.** Seed history is still mock/local,
> but every new question streams token-by-token from the real backend.
> See `UI_PROJECT.md` for the roadmap, decisions, and completion log.

## Status

| Area | State |
| --- | --- |
| Static chat layout (sidebar, header, messages, composer, empty state) | Done |
| Component split (sidebar / message list / composer) | Done — Phase 2 |
| FastAPI backend layer (in Personal-Agent repo) | Done — Phase 3 |
| Agent connection + SSE streaming + Stop/error states | Done — Phases 4–5 |
| Uploads and session persistence | Planned — Phase 6 |

## Two-repo architecture

```text
ChatDoc (this repo, Angular client)          Personal-Agent (backend repo)
  ChatApiService --HTTP/SSE------------->      FastAPI (app/api.py)
    POST /api/chat/stream (SSE tokens)         app/agent.py run_agent_stream()
                                               |-- RAG document search + citations
                                               |-- MCP sales tools
```

## Prerequisites

- Node.js LTS + npm (this machine: Node v26.15.0 / npm 11.21.3)
- Personal-Agent backend cloned separately, with its venv dependencies and `.env` API key

## Getting started (two terminals)

Terminal 1 — backend:

```bash
cd Personal-Agent
pip install -r requirements.txt   # first time / after dep changes
python -m uvicorn app.api:app --port 8000
```

Terminal 2 — client:

```bash
npm install   # first time only
npm start     # ng serve -> http://localhost:4200/
npm run build # production build into dist/
```

Try: "How many orders are pending?", then "What are the line items in
the invoice?", then a follow-up in the same chat. Use **Stop** mid-stream
to see cancellation; stop the backend to see the error banner.

## Project structure

```text
src/
  main.ts                  Bootstrap: starts the Angular app
  index.html               Page shell + <title>
  styles.css               Global styles + design tokens (CSS variables)
  environments/
    environment.ts         apiBaseUrl - the ONLY place the backend origin lives
  app/
    app.ts                 Container: owns state, calls ChatApiService
    app.html               Shell layout: sidebar + topbar + list + composer
    app.css                Container layout, topbar, error banner
    app.config.ts          Providers (HttpClient withFetch)
    components/
      chat-sidebar/        Presentational: sessions list, emits selections
      chat-message-list/   Presentational: messages, citations, empty state
      chat-composer/       Presentational: draft (model()), Ask/Stop, Enter
    core/services/
      chat-api.service.ts  HTTP one-shot + fetch/ReadableStream SSE client
    models/
      chat.models.ts       ChatSession, ChatMessage, citations
      chat-api.models.ts   ChatRequest/Response, ChatStreamEvent (API contract)
    data/mock-data.ts      Seed sessions/prompts (history still local)
```

## Mentor notes — enterprise habits being practiced here

1. **Separate repos, clear boundary:** client here, backend in Personal-Agent,
   communicating only through the typed API contract.
2. **Contract first:** `models/chat-api.models.ts` mirrors backend
   `app/schemas.py`; change both together.
3. **Container vs presentational components:** `App` owns state/effects;
   children receive inputs and emit outputs (inputs down, events up).
4. **Right transport per job:** HttpClient for one-shot JSON, fetch +
   ReadableStream + AbortSignal for SSE token streaming and Stop.
5. **Mock seed, real answers:** early history stays local mock on purpose,
   so mock data is never confused with live tool output.

## Intentionally not done yet

- No document upload/indexing endpoint or UI control (Phase 6)
- No server-side session persistence (session id == backend `thread_id` today)
- No copy/regenerate buttons (added only when they genuinely work)
