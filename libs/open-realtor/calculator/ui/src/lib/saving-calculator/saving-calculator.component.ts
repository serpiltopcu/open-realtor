import { DialogRef } from "@angular/cdk/dialog";
import { Component, Optional } from "@angular/core";
import { NgControl } from "@angular/forms";

@Component({
  selector: 'app-saving-calculator',
  templateUrl: './saving-calculator.component.html'
})
export class SavingCalculatorComponent {
  purchasePrice: any;
  openRealtorSaving: string = '';
  constructor(private dialogRef: DialogRef<SavingCalculatorComponent>) { }

  calculateSaving() {
    let numericValue = this.purchasePrice.slice(1);

    if (!isNaN(numericValue)) {
      this.openRealtorSaving = '$' + (numericValue * 0.03).toFixed(2);
    } else {
      this.openRealtorSaving = '0';
    }
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}