import { Component, computed, inject, signal } from '@angular/core';
import { ChatSidebar } from './components/chat-sidebar/chat-sidebar';
import { ChatMessageList } from './components/chat-message-list/chat-message-list';
import { ChatComposer } from './components/chat-composer/chat-composer';
import { ChatApiService } from './core/services/chat-api.service';
import { MOCK_SESSIONS, QUICK_PROMPTS } from './data/mock-data';
import { ChatSession } from './models/chat.models';

// Container component (smart component): owns ALL state and side effects.
// Children (sidebar / message list / composer) are presentational:
// they receive inputs and emit events, nothing more.
//
// Conversation state still starts from mock seed sessions, but every NEW
// question goes to the real Personal-Agent backend via ChatApiService.
// The session id doubles as the backend thread_id (MemorySaver checkpointer
// key), which is what makes follow-up questions keep context per chat.
@Component({
  imports: [ChatSidebar, ChatMessageList, ChatComposer],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly appTitle = 'Sales Insights AI';
  protected readonly sessions = signal<ChatSession[]>(MOCK_SESSIONS);
  protected readonly quickPrompts = QUICK_PROMPTS;

  protected readonly activeSessionId = signal(MOCK_SESSIONS[0].id);
  protected readonly sidebarOpen = signal(true);
  protected readonly draft = signal('');
  protected readonly isSending = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  private readonly chatApi = inject(ChatApiService);
  private abortController: AbortController | null = null;

  protected readonly activeSession = computed(
    () =>
      this.sessions().find((s) => s.id === this.activeSessionId()) ??
      this.sessions()[0],
  );

  protected selectSession(id: string): void {
    if (this.isSending()) {
      this.stopStreaming();
    }
    this.activeSessionId.set(id);
    this.errorMessage.set(null);
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  protected useQuickPrompt(question: string): void {
    this.draft.set(question);
  }

  protected dismissError(): void {
    this.errorMessage.set(null);
  }

  protected stopStreaming(): void {
    this.abortController?.abort();
  }

  protected async submitQuestion(question: string): Promise<void> {
    const text = question.trim();
    if (!text || this.isSending()) {
      return;
    }

    const sessionId = this.activeSessionId();
    const assistantId = this.newId('msg');

    this.updateSession(sessionId, (session) => ({
      ...session,
      title:
        session.messages.length === 0
          ? text.slice(0, 42)
          : session.title,
      messages: [
        ...session.messages,
        { id: this.newId('msg'), role: 'user', text },
        { id: assistantId, role: 'assistant', text: '', streaming: true },
      ],
    }));

    this.isSending.set(true);
    this.errorMessage.set(null);
    this.abortController = new AbortController();

    try {
      await this.chatApi.streamMessage(
        { question: text, threadId: sessionId },
        {
          onToken: (chunk) => this.appendToken(sessionId, assistantId, chunk),
        },
        this.abortController.signal,
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        // User pressed Stop: keep whatever partial text already arrived.
        this.appendToken(sessionId, assistantId, ' (stopped)');
      } else {
        this.errorMessage.set(
          err instanceof Error
            ? err.message
            : 'Unexpected error while contacting the backend.',
        );
      }
    } finally {
      this.finishMessage(sessionId, assistantId);
      this.isSending.set(false);
      this.abortController = null;
    }
  }

  private appendToken(sessionId: string, messageId: string, chunk: string): void {
    this.updateMessage(sessionId, messageId, (m) => ({
      ...m,
      text: m.text + chunk,
    }));
  }

  private finishMessage(sessionId: string, messageId: string): void {
    this.updateMessage(sessionId, messageId, (m) => ({
      ...m,
      streaming: false,
    }));
  }

  private updateMessage(
    sessionId: string,
    messageId: string,
    update: (message: ChatSession['messages'][number]) => ChatSession['messages'][number],
  ): void {
    this.updateSession(sessionId, (session) => ({
      ...session,
      messages: session.messages.map((m) => (m.id === messageId ? update(m) : m)),
    }));
  }

  private updateSession(
    sessionId: string,
    update: (session: ChatSession) => ChatSession,
  ): void {
    // Signals need a NEW array/object reference to notify templates.
    this.sessions.update((sessions) =>
      sessions.map((s) => (s.id === sessionId ? update(s) : s)),
    );
  }

  private newId(prefix: string): string {
    const unique =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return `${prefix}-${unique}`;
  }
}
