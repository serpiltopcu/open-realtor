import {
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';
import { OfferCommonMethodService } from '@open-realtor/shared/common-methods/src';

@Component({
  selector: 'app-affordability-calculator',
  templateUrl: './affordability-calculator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AffordabilityCalculatorComponent {
  constructor(
    private dialogRef: DialogRef<AffordabilityCalculatorComponent>,
    private offerCommonMethodService: OfferCommonMethodService,
    private cdRef: ChangeDetectorRef
  ) {}

  annualIncome: string = '';
  monthlyDebts: string = '';
  downPayment: string = '';

  homeAffordability: string = '';
  calculated = false;

  calculatePayment() {
    if (
      this.annualIncome === '$'||
      this.monthlyDebts === '$' ||
      this.downPayment === '$'
    ) {
      this.calculated = false;
      return;
    }

    const annualIncomeNum = this.offerCommonMethodService.convertPriceToNumber(
      this.annualIncome
    );
    const monthlyDebtsNum = this.offerCommonMethodService.convertPriceToNumber(
      this.monthlyDebts
    );
    const downPaymentNum = this.offerCommonMethodService.convertPriceToNumber(
      this.downPayment || '0'
    );

    if (
      annualIncomeNum == null ||
      isNaN(annualIncomeNum) ||
      monthlyDebtsNum == null ||
      isNaN(monthlyDebtsNum) ||
      downPaymentNum == null ||
      isNaN(downPaymentNum)
    ) {
      this.calculated = false;
      this.homeAffordability = '';
      this.cdRef.markForCheck();
      return;
    }

    const monthlyIncome = annualIncomeNum / 12;

    const maxMortgagePayment = monthlyIncome * 0.36 - monthlyDebtsNum;

    if (maxMortgagePayment <= 0) {
      this.calculated = true;
      this.homeAffordability = '$0';
      this.cdRef.markForCheck();
      return;
    }

    const maxLoanAmount = Math.floor((maxMortgagePayment / 7.5) * 1000);
    const affordableHome = maxLoanAmount + downPaymentNum;

    this.calculated = true;
    this.homeAffordability = affordableHome.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    });

    this.cdRef.markForCheck();
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
