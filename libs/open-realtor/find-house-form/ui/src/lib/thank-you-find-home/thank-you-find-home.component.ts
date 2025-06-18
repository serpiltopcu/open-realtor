import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-thank-you-find-home',
  templateUrl: './thank-you-find-home.component.html',
})
export class ThankYouFindHomeComponent {
  constructor(private dialogRef: DialogRef<ThankYouFindHomeComponent>) { }
  closeDialog(): void {
    window.location.href = window.location.origin;
  }
}