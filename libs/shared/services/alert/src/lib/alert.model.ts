import { NgIterable } from '@angular/core';
import {
  MatLegacySnackBarHorizontalPosition as MatSnackBarHorizontalPosition,
  MatLegacySnackBarVerticalPosition as MatSnackBarVerticalPosition,
} from '@angular/material/legacy-snack-bar';

export declare type MatSnackBarType = 'success' | 'danger' | 'warning' | 'info' | 'error';

export interface MessageData {
  message: string | NgIterable<string>;
  title?: string;
  buttons?: Array<{ text: string; action: () => void }>;
  okButton?: boolean;
  closeButton?: boolean;
  info?: string;
  subMessage?: string;
}

export interface MatSnackBarData extends MessageData {
  message: string | NgIterable<string>;
  subMessage?: string;
  type: MatSnackBarType;
  duration?: number;
  title?: string;
  btnText?: string;
  horizontalPosition?: MatSnackBarHorizontalPosition;
  verticalPosition?: MatSnackBarVerticalPosition;
  info?: string; 
  isOpenDialog?: boolean;
  redirectUrl?: string;
}

export interface AlertDataModel extends MessageData {
  type: string;
  redirectUrl?: string;
}