import { Component, OnInit } from '@angular/core';
import { AiService } from '../ai.service';
import { delay, finalize, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

import { AiResponse } from './ai.response';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chat',
  templateUrl: './ai.component.html',
  styles: [
    `
      .chat-container {
        max-width: 600px;
        margin: 0 auto;
        padding: 2rem;
      }

      .bot-avatar {
        width: 20px;
        height: 20px;
      }

      .common-questions {
        background-color: #f8f9fa;
      }

      .question-card {
        cursor: pointer;
        transition: background 0.2s ease;

        &:hover {
          background-color: #f1f1f1;
        }
      }

      .input-box {
        background: #fff;
      }
      .chat-dialog {
        position: fixed;
        bottom: 80px;
        right: 30px;
        width: 90%;
        height: 80vh;
        display: flex;
        flex-direction: column;
        background-color: white;
        z-index: 1050;
      }

      .chat-dialog::backdrop {
        background: rgba(0, 0, 0, 0.5);
      }
      .w-24 {
        width: 24%;
      }

      .bubble {
        font-size: medium;
        display: inline-block;
        padding: 6px 12px;
        border-radius: 10px;
        white-space: pre-wrap; 
        max-width: 640px;
        text-align: left;
      }

      .typing-dots .dot {
        display: inline-block;
        animation: blink 1.2s infinite;
      }
      .typing-dots .dot:nth-child(2) {
        animation-delay: 0.2s;
      }
      .typing-dots .dot:nth-child(3) {
        animation-delay: 0.4s;
      }

      @keyframes blink {
        0%,
        20% {
          opacity: 0;
        }
        50% {
          opacity: 1;
        }
        100% {
          opacity: 0;
        }
      }
    `,
  ],
})
export class AiComponent {
  showCommonQuestions = false;
  userInput = '';
  isTyping = false;

  chatMessages: ChatMessage[] = [];

  commonQuestions = [
    {
      title: 'Home value',
      description:
        'How do I price the home so I know what to offer and be competitive?',
    },
    {
      title: 'Inspection contingency',
      description:
        'Should I include a home inspection contingency in my offer?',
    },
    {
      title: 'Lender recommendations',
      description: 'Can you recommend me lenders I can use to get a mortgage?',
    },
    {
      title: 'Home appraisal',
      description:
        'What if the home I made an offer gets appraised much lower compared to what my offer is?',
    },
  ];

  constructor(public ai: AiService) {}

  onQuestionSelect(question: string): void {
    this.userInput = question;
    this.sendMessage();
    this.showCommonQuestions = false;
  }

  close(): void {
    this.ai.closeDialog();
  }

  sendMessage(): void {
    const message = this.userInput.trim();
    if (!message || this.isTyping) return;

    // Kullanıcı mesajını ekle
    this.chatMessages.push({ sender: 'user', text: message });
    this.userInput = '';

    // Typing göstergesi
    this.isTyping = true;
    this.commonQuestions = [];

    this.ai
      .sendMessage(message)
      .pipe(
        // Biraz bekletmek istiyorsan:
        delay(500),
        catchError((err) => {
          // Hata durumunda bot mesajı göster
          this.chatMessages.push({
            sender: 'bot',
            text: 'Sorry, something went wrong. Please try again.',
          });
          return of({ answer: '' } as AiResponse);
        }),
        finalize(() => {
          this.isTyping = false;
        })
      )
      .subscribe((response: AiResponse) => {
        if (response?.answer) {
          this.chatMessages.push({ sender: 'bot', text: response.answer });
        }
      });
  }
}
