import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

// Composer owns only the local draft (via model()). Sending/stopping are
// container (App) responsibilities: this component emits events upward.
@Component({
  selector: 'app-chat-composer',
  imports: [FormsModule],
  templateUrl: './chat-composer.html',
  styleUrl: './chat-composer.css',
})
export class ChatComposer {
  /** Two-way bound draft text, owned by App so quick prompts can fill it. */
  readonly draft = model<string>('');
  readonly isSending = input(false);

  readonly submitted = output<string>();
  readonly stopRequested = output<void>();

  protected submit(): void {
    const question = this.draft().trim();
    if (!question || this.isSending()) {
      return;
    }
    this.submitted.emit(question);
    this.draft.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Enter sends; Shift+Enter inserts a newline (ChatGPT convention).
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.submit();
    }
  }
}
