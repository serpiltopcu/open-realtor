import { DialogRef } from "@angular/cdk/dialog";
import { Component, Optional } from "@angular/core";
import { NgControl } from "@angular/forms";

@Component({
  selector: 'app-saving-calculator',
  templateUrl: './saving-calculator.component.html',
  styles: [
    `.section-one {
    background:#f9f3ef;
} 
  .dash-input-wrapper input:not([type="radio"]) {
    width: 100%;
    height: 55px;
    letter-spacing: -0.16px;
    border: 1px solid #e5e5e5;
    border-radius: 8px;
    padding: 0 20px;
    font-size: 16px;
} .p-5{padding:5%}`]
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