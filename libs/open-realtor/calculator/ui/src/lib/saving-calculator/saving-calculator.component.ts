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
    if (numericValue === null) return;

    if (!isNaN(numericValue)) {
      this.opentrueSaving = (numericValue * 0.03).toLocaleString('en-US', {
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

  closeDialog(): void {
    this.dialogRef.close();
  }
}
