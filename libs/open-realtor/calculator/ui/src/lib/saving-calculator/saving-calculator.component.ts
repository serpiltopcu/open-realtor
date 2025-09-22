import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component } from '@angular/core';
import { OfferCommonMethodService } from '@shared/common-methods';

@Component({
  selector: 'app-saving-calculator',
  templateUrl: './saving-calculator.component.html',
})
export class SavingCalculatorComponent {
  purchasePrice: any;
  opentrueSaving: string = '';
  commissionRate: number | null= 3;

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

    if (numericValue === null || !this.commissionRate) {
      this.opentrueSaving = '';
      return;
    }

    if (!isNaN(numericValue) && !isNaN(this.commissionRate)) {
      this.opentrueSaving = (
        (numericValue * this.commissionRate) /
        100
      ).toLocaleString('en-US', {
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

  onCommissionRateInput(event: any): void {
    const inputElement = event.target as HTMLInputElement;
    let value = inputElement.value;
    value = value.replace(/[^0-9.,]/g, '');

    const firstSepIndex = value.search(/[.,]/);
    if (firstSepIndex !== -1) {
      value =
        value.slice(0, firstSepIndex + 1) +
        value.slice(firstSepIndex + 1).replace(/[.,]/g, '');
    }

    const regex = /^\d{0,1}([.,]\d{0,1})?$/;
    if (!regex.test(value)) {
      value = value.slice(0, -1);
    }

    inputElement.value = value;
    this.commissionRate = value ? parseFloat(value) : null;
    const cursorPosition = inputElement.value.length;
    setTimeout(() => {
      inputElement.setSelectionRange(cursorPosition, cursorPosition);
    });

    this.calculateSaving();
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
