# UI Project Tracker — ChatDoc Client (for Personal-Agent backend)

> **Purpose:** This is the living tracker for building a browser UI client for
> the Personal-Agent backend. It records what we want to achieve, what is
> completed, key decisions, and verification evidence.
>
> **Two-repo setup (important):**
> - **This repo — `ChatDoc`** (`PrathapAllu/ChatDoc`): the Angular UI client only.
> - **Backend repo — `Personal-Agent`** (`PrathapAllu/Personal-Agent`): Python agent,
>   RAG, MCP sales tools. No UI code belongs there.
> - The two projects connect later through an HTTP API, like enterprise
>   frontend/backend services. Never share folders or copy backend code into the client.
>
> **How to maintain (enterprise habit):**
> - Update the checkbox and progress log **in the same session** a step finishes.
> - Never check a box based on generated code alone — run its verification first.
> - Add a dated log entry for every completed step, decision, or blocker.
> - One small, reviewable step at a time. Do not jump ahead to integration early.

---

## 1. Goal — what we want to achieve

Build a **ChatGPT-like web UI** for the existing Personal-Agent
(Sales Insights AI) so a user can, in the browser:

- Ask questions about sales orders and uploaded invoices/documents in natural language.
- Watch answers **stream in token by token** instead of waiting for a CLI response.
- Continue follow-up questions inside the same session, with per-session isolation.
- See **source citations** (filename + page) for document answers.
- Upload documents (PDF/TXT/MD) for indexing and question answering.
- See useful sales output (tables/charts) for order counts and sales totals.
- Use familiar chat controls: new chat, session history, copy, regenerate, stop.

The UI is a client only. It must reuse the existing backend agent logic through
the future API — **never duplicate** agent, RAG, MCP, or sales logic in the frontend,
and never copy backend files into this repo.

## 2. Current state (one line)

Phase 2–5 integrated: Angular component split + FastAPI backend with **live
SSE token streaming** works end-to-end. Chat history seed data is still mock
and sessions are local; uploads/persistence are Phase 6.

## 3. Target architecture (two repos, enterprise-style)

```text
ChatDoc repo (this repo)                    Personal-Agent repo (backend)
Angular UI client (repo root)                 Python backend
    |                                            FastAPI (app/api.py, built)
    |  HTTP / SSE streaming (built)      ->    app/agent.py: run_agent / run_agent_stream
    |                                            |-- document search (RAG, ChromaDB, citations)
    |                                            |-- MCP sales tools (order count, sales total)
```

The client talks to the backend only through `ChatApiService`
(`src/app/core/services/chat-api.service.ts`) using the contract in
`src/app/models/chat-api.models.ts` / backend `app/schemas.py`.

## 4. Roadmap

### Phase 0 — Environment and scaffold ✅ Complete

- [x] Install Node.js LTS (was missing; installed via winget, Node v26.15.0 / npm 11.21.3)
- [x] Scaffold Angular app (Angular CLI 22.3, standalone components)
- [x] Confirm empty boilerplate builds
- [x] Correction: client mistakenly scaffolded/committed inside the Personal-Agent
  backend repo, then **moved into its own ChatDoc client repo**; mistaken backend
  commit removed from Personal-Agent `main` via `git revert` (no force-push)

### Phase 1 — Static UI shell (mock data only) ✅ Complete

- [x] Define shared types first: `src/app/models/chat.models.ts`
- [x] Mock sessions, messages, and quick prompts: `src/app/data/mock-data.ts`
- [x] Root component with local UI state only (signals): `src/app/app.ts`
- [x] ChatGPT-style layout: sidebar, topbar, conversation, composer (`app.html` / `app.css`)
- [x] Empty state with quick prompts (fills composer locally, sends nothing)
- [x] Mock message list with citation chips and a mock sales table
- [x] Sidebar session switching and collapse toggle (mock/local state)
- [x] Composer present with **Ask disabled** and an explicit "not connected yet" hint
- [x] Global design tokens in `styles.css`; enterprise-style notes in `README.md`
- [x] Verify: `npm run build` passes; no HTTP/streaming/agent code in `src`

### Phase 2 — Component split ✅ Complete (trainee browser check pending)

- [x] Split the single `App` component into small components:
  sidebar, message list/item, composer, empty state
- [x] Keep mock data flowing into components via inputs; keep signals/state ownership clear
- [ ] Manually check both states in the browser (trainer verified build; trainee to confirm visually)

### Phase 3 — FastAPI backend layer (Personal-Agent repo) ✅ Chat endpoints complete

- [x] Add minimal FastAPI endpoints for chat (`POST /api/chat`, `POST /api/chat/stream`, `GET /health`)
- [ ] Session endpoints (create/list) — sessions still local in the client (Phase 6/7)
- [x] Reuse `run_agent` / new `run_agent_stream`; preserve session isolation via `thread_id` and citations
- [x] Return structured errors (422 validation, 502 agent failure, SSE `error` event)
- [x] Smoke-test endpoints directly before touching the UI (pytest + live server checks)

### Phase 4 — UI-to-backend integration ✅ Core complete

- [x] Add a typed API service in Angular (`ChatApiService` + `environment.apiBaseUrl`)
- [x] Wire composer send flow, loading/streaming state, Stop, and error banner
- [ ] Real session create/list/select persistence (today: local sessions; `session.id` is sent as `thread_id`)
- [ ] Verify combined sales+document question through the UI (sales-only and document-only verified live via API)

### Phase 5 — Streaming responses ✅ Complete

- [x] Stream agent tokens from backend to browser (SSE: `meta` → `token`* → `done`/`error`)
- [x] Render tokens incrementally; add stop/cancel behavior (AbortController)
- [x] Handle transient model/API errors (retry only before first token; SSE error event + UI banner)

### Phase 6 — Document upload

- [ ] Upload endpoint + UI control for PDF/TXT/MD
- [ ] Connect uploads to the existing ingestion/indexing path in the backend repo
  (`Personal-Agent: app/rag.py`, `app/reader_service.py`)
- [ ] Show indexing status and cited sources from real retrieved chunks

### Phase 7 — Polish and final verification

- [ ] Attach/copy/regenerate controls only where they genuinely work
- [ ] Render real sales results as tables (charts only if time remains)
- [ ] Angular unit tests for components/service; backend tests for new endpoints
- [ ] Update root `README.md` with UI run instructions and limitations
- [ ] Final demo pass: sales, RAG/citations, follow-up, upload, safety refusal

## 5. Decisions log

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-09 | UI framework is **Angular** (not Streamlit, not React) | User choice for this learning build; differs from the original Day-5 Streamlit idea in `AGENTS.md` — recorded here so the change is visible |
| 2026-12-09 | Mock-first, integration later | Review the page design early; backend wiring is a separate, later step |
| 2026-12-09 | Standalone components + signals, no routing yet | Modern Angular default; one page is enough for the shell |
| 2026-12-09 | Single root `App` component for Phase 1 | Intern-friendly starting point; split deliberately in Phase 2 |
| 2026-12-09 | Ask/send disabled in Phase 1 | Makes the "not connected yet" boundary obvious in the UI itself |
| 2026-12-09 | **Two-repo correction:** client lives in `ChatDoc`, backend in `Personal-Agent` | Initial scaffold was mistakenly committed to the backend repo; moved client here and reverted that commit on backend `main` (revert, not rewrite/force-push, because the commit was already pushed) |
| 2026-12-10 | Trainer may implement UI/connection steps directly, teaching concepts alongside | User decision: trainee still implements practice steps, but component/API/streaming implementation is trainer-led so the concepts can be reviewed end-to-end |
| 2026-12-10 | Streaming via **SSE over HTTP** (not WebSocket) | Token flow is one-way server→client; SSE is simpler, rides plain HTTP, and matches fetch + ReadableStream on the client |
| 2026-12-10 | Frontend streaming uses **fetch + ReadableStream**, not HttpClient | HttpClient cannot consume an unbounded event stream incrementally; fetch gives reader + AbortSignal for the Stop button |
| 2026-12-10 | Backend streams only `AIMessageChunk` text; retry only before first token | Prevents leaking raw tool outputs into the UI and prevents duplicated text after mid-stream retries |

## 6. How to run what exists today (two terminals)

Terminal 1 — backend (Personal-Agent repo):

```powershell
cd C:\Users\prath\Downloads\Personal-Agent
.\.venv\Scripts\python.exe -m pip install -r requirements.txt   # first time / after dep changes
.\.venv\Scripts\python.exe -m uvicorn app.api:app --port 8000
```

Terminal 2 — client (this repo):

```powershell
cd C:\Users\prath\Downloads\ChatDoc\ChatDoc
npm install   # first time only
npm start
```

Open `http://localhost:4200/`. Seed chat history is still mock/local, but every
**new question streams live from the backend**. Try: "How many orders are
pending?" (MCP sales tool), then "What are the line items in the invoice?"
(RAG + citations), then a follow-up in the same chat (thread memory).
Stop button cancels an in-flight stream; backend-down shows an error banner.

Build check: `npm run build` (artifacts in `dist/`).
Backend tests: `python -m pytest tests/test_api.py -v` (in Personal-Agent).

## 7. Progress log

```text
Date: 2026-12-09
Phase: 0-1 (environment, scaffold, static UI shell)
Status: Complete
Completed:
  - Installed Node.js LTS via winget (Node was missing from PATH/machine).
  - Scaffolded Angular 22 standalone app in ui/ via Angular CLI.
  - Added models/chat.models.ts (contract-first types).
  - Added data/mock-data.ts (temporary mock sessions/messages/prompts).
  - Built static ChatGPT-style page: sidebar, topbar, mock conversation with
    citations + sales table, empty state, quick prompts, disabled composer.
  - Documented structure and mentor notes in ui/README.md.
Verification:
  - npm run build in ui/ -> passed (bundle in ui/dist/ui/).
  - Searched ui/src for HttpClient/fetch/EventSource/WebSocket/run_agent/API URLs -> none found.
Deliberately not done:
  - No FastAPI endpoints, no agent calls, no streaming, no uploads.
Next:
  - Phase 2: split App into sidebar/message/composer components, still mock-only.
```

```text
Date: 2026-12-09
Phase: Correction — two-repo separation
Status: Complete
Completed:
  - Recognized the mistake: the Angular client had been scaffolded and pushed
    inside the Personal-Agent BACKEND repo. Client and backend are separate
    projects/repos (enterprise frontend/backend split).
  - Copied the Angular app (excluding node_modules/dist/.angular) into this
    ChatDoc client repo root; copied this tracker here and adapted it,
    README.md, and comments to the two-repo architecture.
  - Renamed npm package to chatdoc-client.
  - Reverted the mistaken UI commit on Personal-Agent main (git revert +
    push) so the backend repo contains no UI code again.
Verification:
  - npm install + npm run build in this ChatDoc repo -> passed.
  - Personal-Agent main tree no longer contains ui/ or UI_PROJECT.md.
Deliberately not done:
  - Still no API/streaming/uploads wiring. Repos connect in Phases 3-6.
Next:
  - Phase 2: split App into sidebar/message/composer components, still mock-only.
```

```text
Date: 2026-12-10
Phase: 2-5 (component split, FastAPI connection, UI integration, SSE streaming)
Status: Complete (trainee browser check + Phase 6 remain)
Completed:
  - Fixed trainee sidebar build errors (missing outputs; parent references in
    child template) by completing the inputs-down/events-up wiring.
  - Extracted chat-message-list (empty state, messages, citations, streaming
    cursor/typing dots) and chat-composer (model() draft, Enter-to-send,
    Stop button). Removed the fake mock sales table card.
  - Added src/environments/environment.ts and core/services/chat-api.service.ts
    (HttpClient one-shot method + fetch/ReadableStream SSE streaming parser).
  - Wired App container: append user + streaming assistant placeholder,
    append tokens immutably, Stop via AbortController, error banner,
    session id sent as backend thread_id. provideHttpClient(withFetch()).
  - Backend (Personal-Agent repo): app/schemas.py contract, app/api.py
    (GET /health, POST /api/chat, POST /api/chat/stream SSE, CORS :4200),
    agent.run_agent_stream() (AIMessageChunk-only, retry-before-first-token),
    fastapi/uvicorn/httpx pinned in requirements.txt.
Verification:
  - Angular: npm run build -> passed.
  - Backend: pytest tests/test_api.py -> 6 passed (health, chat, 502 mapping,
    422 validation, SSE token order meta->tokens->done, SSE error event).
  - Live smoke (uvicorn :8000): sales question streamed tokens assembling to
    "3 pending orders" (MCP tool); invoice question streamed line items with
    [source: invoice_sample.txt: page 1] citation (RAG tool).
Deliberately not done:
  - No session persistence endpoints, no uploads (Phase 6), fake sales-table
    card removed rather than faked with real data.
Next:
  - Trainee: run both servers, browser checklist. Then Phase 6 uploads.
```

## 8. Next action

**Trainee browser check, then Phase 6 — document upload.** Run both terminals
from section 6, confirm streaming/Stop/error behavior visually, report results.
Phase 6 adds `POST /api/upload` in the backend repo (connecting to the existing
`reader_service`/`rag.index_docs` path) plus an upload control in the composer.
