import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertComponent } from './alert/alert.component';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DialogModule } from '@angular/cdk/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';


@NgModule({
  imports: [
    CommonModule,
    MatSnackBarModule,
    DialogModule,
    MatTooltipModule,
  ],
  providers: [MatSnackBar],
  exports: [MatSnackBarModule],
  declarations: [AlertComponent],
})
export class SharedAlertModule {}
