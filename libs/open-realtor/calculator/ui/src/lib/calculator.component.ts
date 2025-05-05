import AOS from 'aos';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Dialog } from '@angular/cdk/dialog';
import { SavingCalculatorComponent } from './saving-calculator/saving-calculator.component';
import { MortgagePaymentCalculatorComponent } from './mortgage-payment-calculator/mortgage-payment-calculator.component';
import { AffordabilityCalculatorComponent } from './affordability-calculator/affordability-calculator.component';
@Component({
    selector: 'app-calculator',
    templateUrl: './calculator.component.html',
    styles: [
        `.card-style-nine {
    height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
} `]
})



export class CalculatorComponent {
 
  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private dialog: Dialog) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
    }
  }

  openSavingCalculator(){
    this.dialog.open(SavingCalculatorComponent, {
        width: '650px',
      });
  }

  openMortgagePaymentCalculator(){
    this.dialog.open(MortgagePaymentCalculatorComponent, {
        width: '650px',
      });
  }

  openAffordabilityCalculator(){
    this.dialog.open(AffordabilityCalculatorComponent, {
        width: '650px',
      });
  }
}
