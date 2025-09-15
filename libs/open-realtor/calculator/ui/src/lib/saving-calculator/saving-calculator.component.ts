import { DialogRef } from '@angular/cdk/dialog';
import { Component, Optional, ChangeDetectorRef } from '@angular/core';
import { OfferCommonMethodService } from '@shared/common-methods';

@Component({
  selector: 'app-saving-calculator',
  templateUrl: './saving-calculator.component.html',
})
export class SavingCalculatorComponent {
  purchasePrice: any;
  opentrueSaving: string = '';
commissionRate: number = 3;

  constructor(
    private dialogRef: DialogRef<SavingCalculatorComponent>,
    private offerCommonMethodService: OfferCommonMethodService,
    private cdRef: ChangeDetectorRef
  ) {}

  calculateSaving() {
    if (this.purchasePrice === '$') {
      this.cdRef.detectChanges();

      return;
    }

    let numericValue = this.offerCommonMethodService.convertStringPrice(
      this.purchasePrice
    );

    if (numericValue === null || !this.commissionRate) {this.opentrueSaving = ''; return};

    if (!isNaN(numericValue)) {
      this.opentrueSaving = (numericValue * this.commissionRate/100).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      });
    } else {
      this.opentrueSaving = numericValue.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      });
    }

    this.cdRef.detectChanges();
  }

   onDownPaymentInput(event: any): void {
    const inputElement = event.target as HTMLInputElement;
    let value = inputElement.value;

    value = value.replace(/\D/g, '');

    if (value.length > 2) {
      value = value.slice(0, 2);
    }

    const number = Number(value);

    if (!isNaN(number)) {
      inputElement.value = number.toString();
    } else {
      inputElement.value = '';
    }

    const cursorPosition = inputElement.value.length - 1;
    setTimeout(() => {
      inputElement.setSelectionRange(cursorPosition, cursorPosition);
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
