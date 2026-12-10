// API contract between this Angular client (ChatDoc repo) and the
// FastAPI backend (Personal-Agent repo). Keep field names in sync with
// the backend Pydantic schemas (`app/schemas.py`).

export interface ChatRequest {
  question: string;
  threadId: string;
}

export interface ChatResponse {
  answer: string;
  threadId: string;
}

/** Server-Sent Events payloads emitted by POST /api/chat/stream. */
export type ChatStreamEvent =
  | { type: 'meta'; threadId: string }
  | { type: 'token'; text: string }
  | { type: 'done'; threadId: string }
  | { type: 'error'; message: string };
