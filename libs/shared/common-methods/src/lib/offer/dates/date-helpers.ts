export const isWeekday = (d: Date | null): boolean => {
  const day = (d || new Date()).getDay();
  return day !== 0 && day !== 6;
};

export function addDynamicDays(startDate: Date, daysToAdd: number, options?: { business?: boolean; asString?: boolean }): Date | string {
  const result = new Date(startDate);
  result.setDate(result.getDate() + daysToAdd);
  if (options?.business) {
    const day = result.getDay();
    if (day === 6) result.setDate(result.getDate() + 2);
    else if (day === 0) result.setDate(result.getDate() + 1);
  }
  return options?.asString ? result.toISOString() : result;
}

export function onDateInput(event: Event): string {
  const input = event.target as HTMLInputElement;
  let value = input.value.replace(/\D/g, '');
  if (value.length > 8) value = value.slice(0, 8);

  const parts: string[] = [];
  if (value.length >= 2) parts.push(value.slice(0, 2));     // MM
  if (value.length >= 4) parts.push(value.slice(2, 4));     // DD
  if (value.length > 4)  parts.push(value.slice(4));        // YYYY
  else if (value.length > 2) parts.push(value.slice(2));    // D
  return parts.join('/');
}

export function bindOfferValidityDateChanges(form: any) {
  form.get('step2.OfferValidityDate')?.valueChanges.subscribe((offerDate: Date) => {
    if (offerDate && offerDate.getFullYear() >= new Date().getFullYear()) {
      form.get('step4.PSSignDate')?.setValue(addDynamicDays(offerDate, 9, { business: true, asString: true }));
      const psDate = new Date(form.get('step4.PSSignDate')?.value);

      form.get('step4.ClosingDate')?.setValue(addDynamicDays(psDate, 30, { business: true, asString: true }));
      form.get('step6.Mortgage.FromDate')?.setValue(addDynamicDays(psDate, 1, { asString: true }));
      form.get('step6.Mortgage.ToDate')?.setValue(addDynamicDays(psDate, 7, { asString: true }));

      form.get('step6.Inspection.FromDate')?.setValue(addDynamicDays(offerDate, 4, { asString: true }));
      form.get('step6.Inspection.ToDate')?.setValue(addDynamicDays(offerDate, 8, { asString: true }));

      form.get('step6.Pest.FromDate')?.setValue(addDynamicDays(offerDate, 4, { asString: true }));
      form.get('step6.Pest.ToDate')?.setValue(addDynamicDays(offerDate, 8, { asString: true }));

      form.get('step6.Radon.FromDate')?.setValue(addDynamicDays(offerDate, 4, { asString: true }));
      form.get('step6.Radon.ToDate')?.setValue(addDynamicDays(offerDate, 8, { asString: true }));
    }
  });

  form.get('step2.PurchasePrice')?.valueChanges.subscribe(() => {
    form.get('step2.BuyerCommissionRate')?.updateValueAndValidity();
  });

    form.get('step3.InitialDeposit')?.valueChanges.subscribe(() => {
     form.get('step2.BuyerCommissionRate')?.updateValueAndValidity();
    });
}

export function getAmPmFromTime(time: string): 'AM' | 'PM' {
  if (!time) return 'AM';
  const t = time.toUpperCase();
  if (t.includes('AM')) return 'AM';
  if (t.includes('PM')) return 'PM';
  return 'PM';
}

export function getClosingTime(time: string) {
  return time?.split(' ')?.[0] ?? '';
}