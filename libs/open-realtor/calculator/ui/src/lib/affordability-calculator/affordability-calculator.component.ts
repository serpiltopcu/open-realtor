import { Component, Optional } from "@angular/core";
import { DialogRef } from '@angular/cdk/dialog';
import { OfferCommonMethodService } from "@open-realtor/shared/common-methods/src";
@Component({
    selector: 'app-affordability-calculator',
    templateUrl: './affordability-calculator.component.html'
})
export class AffordabilityCalculatorComponent {
    constructor(private dialogRef: DialogRef<AffordabilityCalculatorComponent>,
        private offerCommonMethodService: OfferCommonMethodService
    ) { }

    annualIncome: string = '';
    monthlyDebts: string = '';
    downPayment: string = '';
    homeAffordability: string = '';
    calculated: boolean = false;

    calculatePayment() {

        if (this.annualIncome === '$' || this.downPayment === '$' || this.monthlyDebts === '$') {
            this.homeAffordability = '';
            return;
        }

        let annualIncomeNum = this.offerCommonMethodService.convertStringPrice(this.annualIncome);
        let monthlyDebtsNum = this.offerCommonMethodService.convertStringPrice(this.monthlyDebts);
        let downPaymentNum = this.offerCommonMethodService.convertStringPrice(this.downPayment);

        const monthlyIncome = annualIncomeNum! / 12;

        const maxMortgagePayment = monthlyIncome * 0.36 - monthlyDebtsNum!;

        if (maxMortgagePayment <= 0) {
            this.homeAffordability = '$0';
            return;
        }

        const maxLoanAmount = Math.floor(maxMortgagePayment / (7.5) * 1000);
        const affordableHome = maxLoanAmount + downPaymentNum!;
        this.calculated = true;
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