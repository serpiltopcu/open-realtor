import { Dialog } from '@angular/cdk/dialog';
import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { MatSnackBarData, MatSnackBarType } from './alert.model';
import { AlertComponent } from './alert/alert.component';
import { debounce } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AlertService {
  snackBarRef!: MatSnackBarRef<any>;

  constructor(
    private snackBar: MatSnackBar,
    private dialog: Dialog
  ) {}

  async open(config: MatSnackBarData) {
    const defaultCloseButtonConfig = {
      closeButton: true,
      okButton: true,
    };
    const defaultConfig = { ...defaultCloseButtonConfig, ...config };

    const translatedTitle = config.title
      ? config.title
      : await this.getTranslatedTitle(config.type);

    if (
      defaultConfig.type === 'success' &&  !defaultConfig.isOpenDialog &&
      typeof defaultConfig.message === 'string'
    ) {
      this.openSnackBar({ ...defaultConfig, title: translatedTitle });
    } else {
      this.openDialog({ ...defaultConfig, title: translatedTitle });
    }
  }

  openRequiredFieldAlert(){
    const config ={ message: '<b>Oops!</b> Looks like you missed some required info. Please fill in all highlighted fields.', type: 'warning' } as MatSnackBarData;

    this.open(config);
  }

  openSnackBar(config: MatSnackBarData) {
    const message = typeof config.message === 'string' ? config.message : '';
    this.snackBarRef = this.snackBar.open(
      message.replace(/<\/?[^>]+(>|$)/g, ''),
      config.btnText || '',
      {
        duration: config.duration || 5000,
        horizontalPosition: config.horizontalPosition || 'center',
        verticalPosition: config.verticalPosition || 'top',
        panelClass: ['snackbar-success'],
      }
    );
  }

  openDialog(config: MatSnackBarData) {
    this.dialog.open(AlertComponent, {
      autoFocus: false,
      data: {
        message: config.message,
        type: config.type === 'danger' ? 'error' : config.type,
        title: config.title,
        buttons: config.buttons,
        okButton: config.okButton,
        closeButton: config.closeButton,
        info: config.info,
        subMessage: config.subMessage,
        redirectUrl: config.redirectUrl,
      },
      disableClose: true,
    });
  }

  close() {
    this.snackBarRef.dismiss();
  }

  async getTranslatedTitle(type: MatSnackBarType): Promise<string> {
    switch (type) {
      case 'success':
        return 'errorMessage.success';
      case 'danger':
        return 'errorMessage.error';
      case 'warning':
        return 'errorMessage.warning';
      case 'info':
        return 'errorMessage.info';
      default:
        return '';
    }
  }
}