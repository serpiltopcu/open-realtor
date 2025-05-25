// component.ts
import { AfterViewChecked, Component, ElementRef, ViewChild } from '@angular/core';
import { AiService } from '../ai.service';

@Component({
  selector: 'app-chat',
  templateUrl: './ai.component.html',
  styles: ['.chat-messages .ai,.chat-messages .user{border-radius:10px;max-width:80%;padding:8px}.chat-container{  z-index: 9999;box-shadow: 0 4px 12px rgba(0,0,0,0.3);position:fixed;bottom:20px;right:20px;width:23%;max-height:500px;background:#fff;border-radius:10px;box-shadow:0 0 15px rgba(0,0,0,.2);display:flex;flex-direction:column;overflow:hidden;font-family:sans-serif}.chat-header{background:#1976d2;color:#fff;padding:10px;font-weight:700;text-align:center}.chat-messages{flex:1;padding:10px;overflow-y:auto;display:flex;flex-direction:column;gap:5px}.chat-messages .user{align-self:flex-end;background:#e0f7fa}.chat-messages .ai{align-self:flex-start;background:#f1f1f1}.chat-input{display:flex;border-top:1px solid #ccc}.chat-input input{flex:1;padding:8px;border:none}.chat-input button{background:#1976d2;color:#fff;border:none;padding:0 15px;cursor:pointer}'],
})
export class AiComponent implements AfterViewChecked {
  userMessage = '';
  messages: { sender: 'user' | 'ai', text: string }[] = [];
  notificationSound = new Audio('assets/sounds/relax-message-tone.mp3');
  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

  constructor(private aiService: AiService) { }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }

  sendMessage() {
    const msg = this.userMessage.trim();
    if (!msg) return;

    this.messages.push({ sender: 'user', text: msg });
    this.userMessage = '';

    this.aiService.sendMessage(msg).subscribe({
      next: res => {
        this.messages.push({ sender: 'ai', text: res.reply });
        this.notificationSound.play();
      },
      error: err => {
        this.messages.push({ sender: 'ai', text: '❗ Bir hata oluştu: ' + err.message });
      }
    });
  }
}
