export const toNum = (v: any) =>
  Number(String(v ?? '').replace(/[^\d.-]/g, ''));

export function convertPriceToNumber(
  price: string | number | null | undefined
): number {
  if (price == null || price === '') return 0;
  const cleaned = String(price)
    .replace(/[^0-9.,-]/g, '')
    .replace(',', '.');
  const num = Number(cleaned);
  return isNaN(num) ? 0 : num;
}

export function isNumber(value: any): boolean {
  return typeof value === 'number' && !isNaN(value);
}
