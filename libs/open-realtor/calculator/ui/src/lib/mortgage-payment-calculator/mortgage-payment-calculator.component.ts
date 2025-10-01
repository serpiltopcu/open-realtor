import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component, Optional } from '@angular/core';
import { OfferCommonMethodService } from '@open-realtor/shared/common-methods/src';

@Component({
  selector: 'app-mortgage-payment-calculator',
  templateUrl: './mortgage-payment-calculator.component.html',
})
export class MortgagePaymentCalculatorComponent {
  constructor(
    private dialogRef: DialogRef<MortgagePaymentCalculatorComponent>,
    private offerCommonMethodService: OfferCommonMethodService,
    private cdRef: ChangeDetectorRef
  ) {}

  loanAmount: string = '';
  annualInterest?: number = undefined;
  loanDuration?: number = undefined;
  monthlyPayment: string = '';

  calculatePayment() {
    if (this.loanAmount === '$' || !this.annualInterest || !this.loanDuration) {
          this.cdRef.detectChanges();
      return;
    }

    let principal = this.offerCommonMethodService.convertPriceToNumber(
      this.loanAmount
    );
    if (principal === null) return;

    const monthlyInterestRate = this.annualInterest / 12 / 100;
    const totalPayments = this.loanDuration * 12;

    if (
      isNaN(principal) ||
      isNaN(monthlyInterestRate) ||
      isNaN(totalPayments)
    ) {    this.cdRef.detectChanges();
      return;
    }

    const numerator =
      monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalPayments);
    const denominator = Math.pow(1 + monthlyInterestRate, totalPayments) - 1;

    const monthly = principal * (numerator / denominator);

    this.monthlyPayment = monthly.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    });

    this.cdRef.detectChanges();
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  validateNumber(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57) && charCode !== 46) {
      event.preventDefault();
    }
  }
}
