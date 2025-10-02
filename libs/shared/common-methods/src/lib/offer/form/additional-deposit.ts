import { FormGroup } from '@angular/forms';
import { convertPriceToNumber } from '../calc/money';

export function calculateAdditionalDeposit(form: FormGroup): number {
  const purchasePrice = convertPriceToNumber(form.get('step2.PurchasePrice')?.value);
  const initialDeposit = convertPriceToNumber(form.get('step3.InitialDeposit')?.value);

  return (purchasePrice * 5) / 100 - initialDeposit;
}

export function setDefaultAdditionalDeposit(form: FormGroup) {
  const additional = calculateAdditionalDeposit(form);
  form.get('step3.AdditionalDeposit')?.setValue(additional);
}
