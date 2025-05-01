import { Dialog } from '@angular/cdk/dialog';
import { Injectable } from '@angular/core';
import { ConfirmComponent } from './confirm/confirm.component';

@Injectable({
  providedIn: 'root',
})
export class ConfirmService {
  constructor(
    private dialog: Dialog,
  ) {}

  public confirm(
    message: string ,
    okText: string = "Yes",
    cancelText: string ="No"
  ) {
    const modalRef = this.dialog.open(ConfirmComponent, {
      data: {
        message: message,
        okText: okText,
        cancelText: cancelText,
        type:"confirm",
      },
      disableClose: true,
      autoFocus: false,
    });

    return modalRef.closed;
  }
}
