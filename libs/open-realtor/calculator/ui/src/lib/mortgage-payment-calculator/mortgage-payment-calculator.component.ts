import { DialogRef } from "@angular/cdk/dialog";
import { Component, Optional } from "@angular/core";
import { NgControl } from "@angular/forms";

@Component({
  selector: 'app-mortgage-payment-calculator',
  templateUrl: './mortgage-payment-calculator.component.html',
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
export class MortgagePaymentCalculatorComponent {
  constructor(private dialogRef: DialogRef<MortgagePaymentCalculatorComponent>) { }


  loanAmount: string = '';
  annualInterest?: number = undefined;
  loanDuration?: number = undefined;
  monthlyPayment: string = '';

  calculatePayment() {
    if (!this.loanAmount || !this.annualInterest || !this.loanDuration) {
      this.monthlyPayment = '';
      return;
    }

    const cleanedLoanAmount = this.loanAmount.slice(1);
    const principal = parseFloat(cleanedLoanAmount);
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