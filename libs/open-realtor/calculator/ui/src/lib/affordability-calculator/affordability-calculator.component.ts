import { Component, Optional } from "@angular/core";
import { DialogRef } from '@angular/cdk/dialog';
@Component({
    selector: 'app-affordability-calculator',
    templateUrl: './affordability-calculator.component.html',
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
export class AffordabilityCalculatorComponent {
    constructor(private dialogRef: DialogRef<AffordabilityCalculatorComponent>){}

    annualIncome: string = '';
    monthlyDebts: string = '';
    downPayment: string = '';
    homeAffordability: string = '';

    calculatePayment() {
        const incomeStr = this.annualIncome.slice(1);
        const annualIncomeNum = parseFloat(incomeStr);

        if (!annualIncomeNum || !this.downPayment || !this.monthlyDebts) {
            this.homeAffordability = '';
            return;
        }

        const monthlyIncome = annualIncomeNum / 12;

        // Max mortgage ödemesi ayda (36% kuralı - diğer borçlar)
        const maxMortgagePayment = monthlyIncome * 0.36 - parseFloat( this.monthlyDebts.slice(1));

        if (maxMortgagePayment <= 0) {
            this.homeAffordability = '$0';
            return;
        }

        // Mortgage hesaplama varsayımı: 30 yıl, %6 faiz
        const rate = 0.06 / 12;
        const months = 30 * 12;
        const factor = (Math.pow(1 + rate, months) - 1) / (rate * Math.pow(1 + rate, months));

        const maxLoanAmount = maxMortgagePayment * factor;
        const affordableHome = maxLoanAmount + parseFloat( this.downPayment.slice(1));

        this.homeAffordability = affordableHome.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
        });
    }

    closeDialog(): void {
        this.dialogRef.close();
      }
}