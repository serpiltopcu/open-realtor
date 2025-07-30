import { DialogRef } from "@angular/cdk/dialog";
import { Component, Optional } from "@angular/core";
import { NgControl } from "@angular/forms";
import { OfferCommonMethodService } from "@open-realtor/shared/common-methods/src";

@Component({
  selector: 'app-mortgage-payment-calculator',
  templateUrl: './mortgage-payment-calculator.component.html'
})
export class MortgagePaymentCalculatorComponent {
  constructor(private dialogRef: DialogRef<MortgagePaymentCalculatorComponent>,
    private offerCommonMethodService: OfferCommonMethodService
  ) { }

  loanAmount: string = '';
  annualInterest?: number = undefined;
  loanDuration?: number = undefined;
  monthlyPayment: string = '';

  calculatePayment() {
    if (!this.loanAmount || !this.annualInterest || !this.loanDuration) {
      this.monthlyPayment = '';
      return;
    }

    let principal = this.offerCommonMethodService.convertStringPrice(this.loanAmount);
    if (principal === null)
      return;

    const monthlyInterestRate = this.annualInterest / 12 / 100;
    const totalPayments = this.loanDuration * 12;

    if (isNaN(principal) || isNaN(monthlyInterestRate) || isNaN(totalPayments)) {
      this.monthlyPayment = '';
      return;
    }

    const numerator = monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalPayments);
    const denominator = Math.pow(1 + monthlyInterestRate, totalPayments) - 1;

    const monthly = principal * (numerator / denominator);

    this.monthlyPayment = monthly.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}