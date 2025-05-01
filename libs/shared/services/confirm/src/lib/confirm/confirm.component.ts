import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogData } from '../confirm.model';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'lib-confirm',
  templateUrl: './confirm.component.html',
  styles: [
    `
      :host {
        display: block;
        min-width: 150px;
      }
    `,
  ],
})
export class ConfirmComponent {
  constructor(
    public dialogRef: DialogRef<boolean>,
    @Inject(DIALOG_DATA) public data: DialogData
  ) {}

  public decline() {
    this.dialogRef.close(false);
  }

  public accept() {
    this.dialogRef.close(true);
  }
}