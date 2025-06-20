import { Component } from '@angular/core';
import { AiService } from '../../ai.service';

@Component({
  selector: 'app-chat-button',
  template: `
     <button class="scroll-top" style="display:block" (click)="openChat()">
   <i class="fa fa-comment fs-24" ></i>
  </button>
  `,
})
export class ChatAiButtonComponent {
  constructor(private chatService: AiService) {}

  openChat() {
    this.chatService.toggleDialog();
  }
}
