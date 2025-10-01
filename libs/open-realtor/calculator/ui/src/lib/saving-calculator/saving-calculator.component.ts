import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component } from '@angular/core';
import { OfferCommonMethodService } from '@shared/common-methods';
import { environment } from '@open-realtor/shared/environments';

@Component({
  selector: 'app-saving-calculator',
  templateUrl: './saving-calculator.component.html',
})
export class SavingCalculatorComponent {
  purchasePrice: string = '';
  commissionRateInput: string = '3';
  opentrueSaving = '';

  readonly openTrueCommission = environment.commission as number;

  constructor(
    private dialogRef: DialogRef<SavingCalculatorComponent>,
    private offerCommonMethodService: OfferCommonMethodService,
    private cdRef: ChangeDetectorRef
  ) {}

  private formatUSD(amount: number, fractionDigits = 0): string {
    return amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
  }

  private parseAndClampRate(input: string | null | undefined): number | null {
    if (!input) return null;

    let val = String(input).replace(/[^0-9.,]/g, '');

    const firstSep = val.search(/[.,]/);
    if (firstSep !== -1) {
      val = val.slice(0, firstSep + 1) + val.slice(firstSep + 1).replace(/[.,]/g, '');
    }

    val = val.replace(',', '.');

    const match = val.match(/^(\d{1,2})(?:\.(\d))?$/);
    if (!match) {
      const fallback = parseFloat(val);
      if (isNaN(fallback)) return null;
      return this.clamp(Number(fallback.toFixed(1)), 0, 10);
    }

    const num = parseFloat(match[0]);
    if (isNaN(num)) return null;

    return this.clamp(Number(num.toFixed(1)), 0, 10);
  }

  private clamp(n: number, min: number, max: number): number {
    return Math.min(Math.max(n, min), max);
  }

  private parsePrice(input: string | number | null | undefined): number | null {
    if (input === '$' || input === null || input === undefined) return null;
    if (typeof input === 'number') return isFinite(input) ? input : null;

    const numeric = this.offerCommonMethodService.convertPriceToNumber(input);
    return typeof numeric === 'number' && isFinite(numeric) ? numeric : null;
  }

  calculateSaving(): void {
    const price = this.parsePrice(this.purchasePrice);
    const rate = this.parseAndClampRate(this.commissionRateInput);

    if (price === null || rate === null) {
      this.opentrueSaving = '';
      this.cdRef.detectChanges();
      return;
    }debugger
    const gross = (price * rate) / 100;

    const saving = Math.max(0, gross - this.openTrueCommission);

    this.opentrueSaving = this.formatUSD(saving, 0);
    this.cdRef.detectChanges();
  }

  onCommissionRateInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const normalized = (el.value || '').replace(/[^0-9.,]/g, '');

    const firstSep = normalized.search(/[.,]/);
    let value = normalized;
    if (firstSep !== -1) {
      value =
        normalized.slice(0, firstSep + 1) +
        normalized.slice(firstSep + 1).replace(/[.,]/g, '');
    }

    const oneDecimal = value
      .replace(',', '.')
      .replace(/^(\d{1,2})(?:\.(\d).*)?$/, (_m, i, d) => (d ? `${i}.${d}` : `${i}`));

    el.value = oneDecimal;
    this.commissionRateInput = oneDecimal;

    const cursor = el.value.length;
    setTimeout(() => el.setSelectionRange(cursor, cursor));

    this.calculateSaving();
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
