import { Component, OnInit } from '@angular/core';
import { AiService } from '../ai.service';
import { debounce } from 'rxjs';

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
    `,
  ],
})
export class AiComponent  {
  showCommonQuestions = false;
  userInput = '';
  chatMessages: { sender: 'user' | 'bot'; text: string }[] = [];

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

  close() {
    this.ai.closeDialog();
  }

  sendMessage() {
    const message = this.userInput.trim();
    if (!message) return;

    this.chatMessages.push({
      sender: 'user',
      text: message,
    });

    this.chatMessages.push({
      sender: 'bot',
      text: 'Processing your request...',
    });

    this.userInput = '';
  }
}
