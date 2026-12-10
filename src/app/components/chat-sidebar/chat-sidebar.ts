import { Component, input, output } from '@angular/core';
import type { ChatSession } from '../../models/chat.models';

// Presentational component: inputs down, events up.
// It owns NO state and calls NO services - App owns sessions/activeSessionId.
@Component({
  selector: 'app-chat-sidebar',
  templateUrl: './chat-sidebar.html',
  styleUrl: './chat-sidebar.css',
})
export class ChatSidebar {
  readonly title = input.required<string>();
  readonly sessions = input.required<readonly ChatSession[]>();
  readonly activeSessionId = input.required<string>();

  readonly sessionSelected = output<string>();
  readonly newChatRequested = output<void>();
}
