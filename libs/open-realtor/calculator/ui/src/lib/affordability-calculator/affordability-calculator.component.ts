import { Component, Optional } from "@angular/core";
import { DialogRef } from '@angular/cdk/dialog';
@Component({
    selector: 'app-affordability-calculator',
    templateUrl: './affordability-calculator.component.html'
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