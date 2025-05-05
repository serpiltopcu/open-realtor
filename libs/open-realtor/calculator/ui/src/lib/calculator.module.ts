import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalculatorComponent } from './calculator.component';
import { RouterModule, Routes } from '@angular/router';
import { SavingCalculatorComponent } from './saving-calculator/saving-calculator.component';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format';
import { MatInputModule } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MortgagePaymentCalculatorComponent } from './mortgage-payment-calculator/mortgage-payment-calculator.component';
import { AffordabilityCalculatorComponent } from './affordability-calculator/affordability-calculator.component';
import { MatIconModule } from '@angular/material/icon';
const routes: Routes = [
  {
    path: '',
    component: CalculatorComponent,
  },
];


@NgModule({
  imports: [CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule ,
    CurrencyFormatModule,
    MatInputModule ,
    FormsModule,
    MatIconModule
  ], 
   exports: [CalculatorComponent, SavingCalculatorComponent, MortgagePaymentCalculatorComponent, AffordabilityCalculatorComponent],
  declarations: [CalculatorComponent, SavingCalculatorComponent, MortgagePaymentCalculatorComponent, AffordabilityCalculatorComponent],
})
export class CalculatorModule {}
