import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  ViewChild,
} from '@angular/core';
import { AlertDataModel } from '../alert.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.css'],
})
export class AlertComponent implements AfterViewInit {
  constructor(
    private router: Router,
    public dialogRef: DialogRef,
    @Inject(DIALOG_DATA)
    public data: AlertDataModel
  ) {}

  @ViewChild('buttonField') buttonField: ElementRef | undefined;
  ngAfterViewInit(): void {
    if (this.data.type === 'error') this.buttonField?.nativeElement.focus();
  }

  get isArrayMessage(): boolean {
    return Array.isArray(this.data?.message);
  }

  onOkClick() {
    this.dialogRef.close();

    if (this.data.redirectUrl) {
      this.router.navigateByUrl(this.data.redirectUrl);
    }
  }
}
