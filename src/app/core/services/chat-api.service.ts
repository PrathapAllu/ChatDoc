import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ChatRequest,
  ChatResponse,
  ChatStreamEvent,
} from '../../models/chat-api.models';
import { environment } from '../../../environments/environment';

export interface ChatStreamHandlers {
  onToken: (text: string) => void;
  onMeta?: (threadId: string) => void;
}

/**
 * Single gateway between this client repo and the Personal-Agent backend.
 *
 * Two transports, deliberately:
 * - sendMessage(): plain HttpClient POST (simple request/response). Good for
 *   fallbacks, tests, and learning the basic contract.
 * - streamMessage(): fetch + ReadableStream. HttpClient cannot consume a
 *   long-lived text/event-stream incrementally, so streaming uses fetch with
 *   an AbortSignal so the UI Stop button can cancel the request.
 */
@Injectable({ providedIn: 'root' })
export class ChatApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  sendMessage(request: ChatRequest): Promise<ChatResponse> {
    return firstValueFrom(
      this.http.post<ChatResponse>(`${this.baseUrl}/api/chat`, request),
    );
  }

  async streamMessage(
    request: ChatRequest,
    handlers: ChatStreamHandlers,
    signal?: AbortSignal,
  ): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(request),
      signal,
    });

    if (!response.ok || !response.body) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `Chat API request failed (${response.status})${detail ? `: ${detail}` : ''}`,
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      // Stream mode: partial multi-byte characters are held by the decoder.
      buffer += decoder.decode(value, { stream: true });

      // SSE frames are separated by a blank line (\n\n).
      let splitIndex = buffer.indexOf('\n\n');
      while (splitIndex >= 0) {
        const frame = buffer.slice(0, splitIndex);
        buffer = buffer.slice(splitIndex + 2);
        this.handleFrame(frame, handlers);
        splitIndex = buffer.indexOf('\n\n');
      }
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
      this.handleFrame(buffer, handlers);
    }
  }

  private handleFrame(frame: string, handlers: ChatStreamHandlers): void {
    const data = frame
      .split('\n')
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice('data:'.length).trim())
      .join('\n');

    if (!data) {
      return;
    }

    let event: ChatStreamEvent;
    try {
      event = JSON.parse(data) as ChatStreamEvent;
    } catch {
      return; // Ignore malformed frames rather than breaking the whole stream.
    }

    switch (event.type) {
      case 'meta':
        handlers.onMeta?.(event.threadId);
        break;
      case 'token':
        handlers.onToken(event.text);
        break;
      case 'done':
        break;
      case 'error':
        throw new Error(event.message);
    }
  }
}
