import { NgModule } from '@angular/core';
import { CurrencyFormatDirective } from './currency-format.directive';
import { PercentFormatDirective } from './percent-format.directive';

@NgModule({
  declarations: [CurrencyFormatDirective, PercentFormatDirective],
  exports: [CurrencyFormatDirective,PercentFormatDirective ],
})
export class CurrencyFormatModule {}