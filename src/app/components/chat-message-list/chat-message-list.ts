import { Component, input, output } from '@angular/core';
import { ChatMessage, QuickPrompt } from '../../models/chat.models';

// Presentational list: renders messages (including in-progress streaming
// placeholders) and the empty state. Emits quick-prompt choices upward;
// App owns all conversation state.
@Component({
  selector: 'app-chat-message-list',
  templateUrl: './chat-message-list.html',
  styleUrl: './chat-message-list.css',
})
export class ChatMessageList {
  readonly messages = input.required<readonly ChatMessage[]>();
  readonly quickPrompts = input.required<readonly QuickPrompt[]>();
  readonly isSending = input(false);

  readonly quickPromptSelected = output<string>();
}
