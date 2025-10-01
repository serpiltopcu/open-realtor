import { Directive, ElementRef, HostListener, Renderer2, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: '[appPercentFormat]',
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => PercentFormatDirective),
    multi: true
  }]
})
export class PercentFormatDirective implements ControlValueAccessor {
  private onChange: (v: number|null)=>void = () => {};
  private onTouched: ()=>void = () => {};

  constructor(private el: ElementRef<HTMLInputElement>, private r: Renderer2) {}

  writeValue(v: number | string | null): void {
    if (v === null || v === undefined || v === '') { this.setView(''); return; }
    const num = typeof v === 'number' ? v : this.parse(v);
    this.setView(this.format(num));
  }
  registerOnChange(fn: any) { this.onChange = fn; }
  registerOnTouched(fn: any) { this.onTouched = fn; }
  setDisabledState(disabled: boolean) { this.r.setProperty(this.el.nativeElement, 'disabled', disabled); }

  @HostListener('input', ['$event'])
  onInput(e: Event) {
    const rawStr = (e.target as HTMLInputElement).value;
    const num = this.parse(rawStr);         
    this.onChange(isNaN(num) ? null : num);  
    this.setView(rawStr.replace('%',''));    
  }

  @HostListener('blur')
  onBlur() {
    this.onTouched();
    let num = this.parse(this.el.nativeElement.value);
    if (!isNaN(num)) {
      num = Math.min(100, Math.max(0, num));
      this.setView(this.format(num));
      this.onChange(num);
    } else {
      this.setView('');
      this.onChange(null);
    }
  }

  // Helpers
  private setView(v: string) { this.r.setProperty(this.el.nativeElement, 'value', v); }
  private parse(s: string): number {
    const cleaned = (s ?? '').toString().replace(/[^0-9,.\-]/g, '').replace(',', '.');
    return parseFloat(cleaned);
  }
  private format(n: number): string {
    return `${Number.isFinite(n) ? n.toString().replace(/(\.\d{0,2}).*$/, '$1') : ''}%`;
  }
}
