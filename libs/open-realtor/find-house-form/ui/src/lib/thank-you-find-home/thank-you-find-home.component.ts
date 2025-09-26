import {  Component} from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-thank-you-find-home',
  templateUrl: './thank-you-find-home.component.html',
})
export class ThankYouFindHomeComponent {
  
  constructor(
    private dialogRef: DialogRef
    ) {}

  openChat() {
    this.dialogRef.close('openAi');
  }

  closeDialog(): void {
    window.location.href = window.location.origin;
  }
}
