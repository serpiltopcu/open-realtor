// shared/offer/calc/mortgage.ts
import { FormGroup } from '@angular/forms';
import { convertPriceToNumber } from './money';

/** Formdan satın alma fiyatını güvenli şekilde okur */
export function purchasePrice(form: FormGroup): number {
  return convertPriceToNumber(form.get('step2.PurchasePrice')?.value) || 0;
}

/** Formdan peşinat yüzdesini (0–100) güvenli şekilde okur */
export function downPaymentRate(form: FormGroup): number {
  const v = form.get('step2.DownPayment')?.value;
  if (typeof v === 'number' && isFinite(v)) return v;
  const n = Number(String(v ?? '').replace(',', '.'));
  return isFinite(n) ? n : 0;
}

/** Peşinat tutarı = PurchasePrice * (DownPayment% / 100) */
export function downPaymentAmount(form: FormGroup): number {
  return purchasePrice(form) * (downPaymentRate(form) / 100);
}

/** Kredi tutarı = PurchasePrice - DownPaymentAmount */
export function loanAmount(form: FormGroup): number {
  return purchasePrice(form) - downPaymentAmount(form);
}

/* İstersen form bağımsız pure versiyonlar da hazır: */
export function calcDownPaymentAmount(price: number, ratePct: number): number {
  const p = isFinite(price) ? price : 0;
  const r = isFinite(ratePct) ? ratePct : 0;
  return p * (r / 100);
}
export function calcLoanAmount(price: number, ratePct: number): number {
  return (isFinite(price) ? price : 0) - calcDownPaymentAmount(price, ratePct);
}
