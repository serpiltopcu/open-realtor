import {
  Directive,
  HostListener,
  ElementRef,
  Renderer2,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: '[appCurrencyFormat]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CurrencyFormatDirective),
      multi: true,
    },
  ],
})
export class CurrencyFormatDirective implements ControlValueAccessor {
  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private el: ElementRef<HTMLInputElement>,
    private renderer: Renderer2
  ) {}

  writeValue(value: number | string | null): void {
    if (value === null || value === undefined || value === '') {
      this.setViewValue('');
      return;
    }
    const num = typeof value === 'number' ? value : this.unformat(value);
    this.setViewValue(this.format(num));
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.renderer.setProperty(this.el.nativeElement, 'disabled', isDisabled);
  }

  @HostListener('input', ['$event'])
  onInput(e: Event) {
    const input = e.target as HTMLInputElement;
    const str = input.value ?? '';

    if (!str.trim()) {
      this.onChange(null);
      this.setViewValue('');
      return;
    }

    const raw = this.unformat(str);

    if (!Number.isFinite(raw)) {
      this.onChange(null);
      this.setViewValue('');
      return;
    }

    this.onChange(raw);
    this.setViewValue(this.format(raw));
  }

  @HostListener('blur')
  onBlur() {
    this.onTouched();
    const str = this.el.nativeElement.value ?? '';
    if (!str.trim()) {
      this.onChange(null);
      this.setViewValue('');
      return;
    }

    const raw = this.unformat(str);
    if (!Number.isFinite(raw)) {
      this.onChange(null);
      this.setViewValue('');
      return;
    }

    this.setViewValue(this.format(raw));
    this.onChange(raw);
  }

  private setViewValue(val: string) {
    this.renderer.setProperty(this.el.nativeElement, 'value', val);
  }

  private unformat(v: string): number {
    const cleaned = (v ?? '')
      .toString()
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*)\./g, '$1');

    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : NaN;
  }

  private format(n: number): string {
    if (!Number.isFinite(n)) return '';
    const numStr = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);
    return `$${numStr}`;
  }
}
