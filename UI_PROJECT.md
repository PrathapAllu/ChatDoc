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

Static Angular page shell is built and compiling **in this ChatDoc repo**.
**No backend, agent, or streaming integration exists yet — intentionally.**

## 3. Target architecture (two repos, enterprise-style)

```text
ChatDoc repo (this repo)                    Personal-Agent repo (backend)
Angular UI client (repo root)                 Python backend
    |                                            FastAPI (future, thin API layer)
    |  HTTP / streaming (future phases)  ->    app/agent.py: run_agent(question, thread_id)
    |                                            |-- document search (RAG, ChromaDB, citations)
    |                                            |-- MCP sales tools (order count, sales total)
```

Current phase stops at the Angular client box, using mock data in
`src/app/data/mock-data.ts`. The client must work standalone (mock) before
any cross-repo API wiring begins.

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

### Phase 2 — Component split (still no backend)

- [ ] Split the single `App` component into small components:
  sidebar, message list/item, composer, empty state
- [ ] Keep mock data flowing into components via inputs; keep signals/state ownership clear
- [ ] Re-run build and manually check both mock states (conversation + empty)

### Phase 3 — FastAPI backend layer

- [ ] Add minimal FastAPI endpoints for chat, sessions, and document upload
- [ ] Reuse `run_agent(question, thread_id)`; preserve session isolation and citations
- [ ] Return structured errors (validation, agent/API failures) instead of hangs
- [ ] Smoke-test endpoints directly before touching the UI

### Phase 4 — UI-to-backend integration (non-streaming first)

- [ ] Add a typed API service in Angular; replace `mock-data.ts` with real responses
- [ ] Wire composer send flow, loading state, and error display
- [ ] Real session create/list/select flows backed by `thread_id`
- [ ] Verify end-to-end: sales-only, document-only, and combined questions

### Phase 5 — Streaming responses

- [ ] Stream agent tokens from backend to browser (SSE or equivalent)
- [ ] Render tokens incrementally; add stop/cancel behavior
- [ ] Handle transient model/API errors with the existing retry/fallback behavior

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

## 6. How to run what exists today

```powershell
cd C:\Users\prath\Downloads\ChatDoc\ChatDoc   # this client repo (Angular app at repo root)
npm install   # first time only
npm start
```

Open `http://localhost:4200/`. Click mock sessions in the sidebar; **New chat**
shows the empty state. The composer accepts local typing only — sending is disabled.
No backend needs to be running for this static shell.

Build check: `npm run build` (artifacts in `dist/`).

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

## 8. Next action

**Phase 2 — component split.** Review the static page in the browser first,
then break `App` into small components one at a time, rebuilding after each.
