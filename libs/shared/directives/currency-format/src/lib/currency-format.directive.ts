import { Directive, HostListener, ElementRef, Optional } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appCurrencyFormat]'
})
export class CurrencyFormatDirective {

  constructor(@Optional() private control: NgControl) {}

  @HostListener('input', ['$event'])
  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    const numericValue = input.value.replace(/[^0-9]/g, '');
    if (this.control && this.control.control) {
      this.control.control.setValue(`$${numericValue}`);
    }

    const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    input.value = `$${formattedValue}`;    
  }
}
