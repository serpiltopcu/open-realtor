import { Component } from '@angular/core';
import { AiService } from '../../ai.service';

@Component({
  selector: 'app-chat-button',
  template: `
    <button class="scroll-top ask-ai-btn" (click)="openChat()">
      Ask Opentrue AI
      <img src="assets/images/icon/ai-technology.png" alt="Opentrue AI Icon" />
    </button>
  `,
  styles: [
    `
      .ask-ai-btn {
        border: 2px solid #007bff;
        color: #007bff;
        background-color: white;
        padding: 8px 16px;
        border-radius: 25px;
        font-size: 16px;
        font-weight: 500;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        line-height: 35px;
        position: fixed;
        bottom: 20px;
        right: 5px;
        z-index: 99;
        height: 35px;
        max-width: 100vw;
        min-width: 210px;
      }

      .ask-ai-btn img {
        width: 1.8vw;
        height: 1.8vw;
      }

      @media (max-width: 1024px) {
        .ask-ai-btn img {
          width: 30px;
          height: 30px;
        }
      }

      .ask-ai-btn:hover {
        background-color: #007bff;
        color: white;
      }

      .ask-ai-btn:hover img {
        filter: brightness(0) invert(1); /* simgeyi beyaza çevirir */
      }
    `,
  ],
})
export class ChatAiButtonComponent {
  constructor(private chatService: AiService) {}

  openChat() {
    this.chatService.toggleDialog();
  }
}
