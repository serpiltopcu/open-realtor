import {
  Directive,
  HostListener,
  ElementRef,
  Optional,
  Renderer2,
  OnInit,
} from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appCurrencyFormat]',
})
export class CurrencyFormatDirective implements OnInit {
  constructor(
    private el: ElementRef<HTMLInputElement>,
    private renderer: Renderer2,
    @Optional() private control: NgControl
  ) {}

  ngOnInit(): void {
    const initialValue = this.el.nativeElement.value;
    this.formatAndSetValue(initialValue);
  }

  @HostListener('input', ['$event'])
  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.formatAndSetValue(input.value);
  }

  private formatAndSetValue(rawValue: string): void {
    const numericValue = rawValue.replace(/[^0-9]/g, '');

    const formatted = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    const displayValue = `$${formatted}`;

    this.renderer.setProperty(this.el.nativeElement, 'value', displayValue);

    if (this.control?.control) {
      this.control.control.setValue(displayValue, { emitEvent: false });
    }
  }
}
