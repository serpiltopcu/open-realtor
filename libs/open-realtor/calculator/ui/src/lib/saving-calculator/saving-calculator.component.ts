import { DialogRef } from "@angular/cdk/dialog";
import { Component, Optional } from "@angular/core";
import { OfferCommonMethodService } from '@shared/common-methods';

@Component({
  selector: 'app-saving-calculator',
  templateUrl: './saving-calculator.component.html'
})
export class SavingCalculatorComponent {
  purchasePrice: any;
  opentrueSaving: string = '';
  constructor(private dialogRef: DialogRef<SavingCalculatorComponent>,
    private offerCommonMethodService: OfferCommonMethodService,
  ) { }

  calculateSaving() {
    let numericValue = this.offerCommonMethodService.convertStringPrice(this.purchasePrice);
    if (numericValue === null)
      return;

    if (!isNaN(numericValue)) {
      this.opentrueSaving = '$' + (numericValue * 0.03).toFixed(2);
    } else {
      this.opentrueSaving = '0';
    }
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}