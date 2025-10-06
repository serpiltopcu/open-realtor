import { convertPriceToNumber } from './money';

export function normalizeRateInput(raw: string): string {
  if (raw == null as any) return '';
  let value = raw.toString().replace(/[^0-9.]/g, '');
  const firstDotIndex = value.indexOf('.');
  if (firstDotIndex !== -1) {
    value = value.slice(0, firstDotIndex + 1) + value.slice(firstDotIndex + 1).replace(/\./g, '');
  }
  const regex = /^\d{0,1}(\.\d{0,1})?$/;
  if (!regex.test(value)) value = value.slice(0, -1);
  return value;
}

export function calcRebate(offerPrice: number, rateInput: string | number, base = 1500): number {
  const parsed = parseFloat(String(rateInput).replace(',', '.'));
  const raw = offerPrice * (parsed / 100) - base;
  return Math.max(0, raw);
}

export function calculateCommissionRate(form: any, base = 1500): number {
  const offerPrice = convertPriceToNumber(form.get('step2.PurchasePrice')?.value);
  const rate = Number(normalizeRateInput(form.get('step2.BuyerCommissionRate')?.value));
  if (!offerPrice) return 0;
  return calcRebate(offerPrice, rate, base);
}

export function commissionText(form: any, base = 1500): string {
  const raw = String(form.get('step2.BuyerCommissionRate')?.value ?? '');
  const rate = parseFloat(normalizeRateInput(raw));
  const rebate = calculateCommissionRate(form, base);
  const rebateFormatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(rebate);
  const head = `Default is 2.5% and can be adjusted. Based on ${rate}%, you’ll receive ${rebateFormatted} as your rebate.`;
  if (rate < 2) return `${head} We don’t recommend going below 2%.`;
  if (rate > 3) return `${head} We don’t recommend going above 3% —it can make your offer less desirable.`;
  return head;
}

export function buyerCommissionRateInput(event: any, form: any): void {
  const inputElement = event.target as HTMLInputElement;
  const value = normalizeRateInput(inputElement.value);
  inputElement.value = value;
  const cursorPosition = inputElement.value.length;
  setTimeout(() => inputElement.setSelectionRange(cursorPosition, cursorPosition));
  if (value === '') form.get('step2.BuyerCommissionRate')?.setValue(0);
  commissionText(form);
}
