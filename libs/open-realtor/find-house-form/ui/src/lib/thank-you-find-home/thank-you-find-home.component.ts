import {  Component} from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';
import { AiService } from '@open-realtor/services/ai';

@Component({
  selector: 'app-thank-you-find-home',
  templateUrl: './thank-you-find-home.component.html',
})
export class ThankYouFindHomeComponent {
  
  constructor(
    private dialogRef: DialogRef<ThankYouFindHomeComponent>,
    private chatService: AiService
  ) {}

  openChat() {
   // this.dialogRef.close();
    this.chatService.toggleDialog();
  }

  closeDialog(): void {
    window.location.href = window.location.origin;
  }
}
