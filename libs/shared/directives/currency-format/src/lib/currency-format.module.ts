import { NgModule } from '@angular/core';
import { CurrencyFormatDirective } from './currency-format.directive';

@NgModule({
  declarations: [CurrencyFormatDirective],
  exports: [CurrencyFormatDirective],
})
export class CurrencyFormatModule {}