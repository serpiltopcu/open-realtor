import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AiService } from '../../ai.service';

@Component({
  selector: 'app-chat-button',
  template: `
    <button
      class="scroll-top ask-ai-btn"
      [ngClass]="{ 'icon-only': !showText }"
      (click)="openChat()"
      [attr.aria-label]="showText ? 'Ask Opentrue AI' : 'Open AI chat'"
      type="button"
    >
      <ng-container *ngIf="showText">Ask Opentrue AI</ng-container>
      <img src="assets/images/icon/ai-technology.png" alt="" />
    </button>
  `,
  styles: [`
    .ask-ai-btn {
      border: 2px solid #007bff;
      color: #007bff;
      background-color: #fff;
      padding: 8px 16px;
      border-radius: 25px;
      font-size: 16px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: all .2s ease;
      line-height: 35px;
      position: fixed;
      bottom: 20px;
      right: 5px;
      z-index: 99;
      height: 40px;
      max-width: 100vw;
      min-width: 210px;   /* ← metinli halde geniş görünüm */
    }

    /* Yalnızca ikon modu */
    .ask-ai-btn.icon-only {
      padding: 6px;
      width: 44px;        /* sabit kare */
      min-width: 44px;    /* min-width kilidi kaldır */
      height: 44px;
      border-radius: 9999px;
      gap: 0;             /* metin yok, boşluk da yok */
      justify-content: center;
    }

    .ask-ai-btn img {
      width: 24px;
      height: 24px;
    }

    @media (max-width: 1024px) {
      .ask-ai-btn img { width: 28px; height: 28px; }
      .ask-ai-btn.icon-only { width: 48px; min-width: 48px; height: 48px; }
    }

    .ask-ai-btn:hover {
      background-color: #007bff;
      color: #fff;
    }
    .ask-ai-btn:hover img {
      filter: brightness(0) invert(1);
    }
  `],
})
export class ChatAiButtonComponent {
  showText = true;

  constructor(private chatService: AiService, private router: Router) {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        const url = this.router.url;
        const hideTextRoutes = ['/find-house', '/form'];
        this.showText = !hideTextRoutes.some(route => url.startsWith(route));
      });
  }

  openChat() {
    this.chatService.toggleDialog();
  }
}
