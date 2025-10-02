import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function rateRangeValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value == null || control.value === '') return null;
    const value = parseFloat(String(control.value).replace(',', '.'));
    if (isNaN(value) || value < min || value > max) return { rateOutOfRange: { min, max } };
    return null;
  };
}

export const rateRangeValidatorDynamic =
  (purchasePriceControlName: string, getMinFromPrice: (purchase: number) => number, max: number): ValidatorFn =>
  (control: AbstractControl): ValidationErrors | null => {
    if (!control.parent) return null;
    const purchasePriceCtrl = control.parent.get(purchasePriceControlName);
    const purchase = Number(purchasePriceCtrl?.value) || 0;
    const min = getMinFromPrice(purchase);
    const value = Number(String(control.value).replace(',', '.'));
    if (isNaN(value)) return { invalidNumber: true };
    if (value < min || value > max) return { rangeError: { min, max, actual: value } };
    return null;
  };

export const maxOfferNotExceedPurchase = (): ValidatorFn =>
  (form: AbstractControl) => {
    const purchaseCtrl = form.get('step2.PurchasePrice');
    const isSelectCtrl = form.get('step7.EscalationClause.IsSelect');
    const maxCtrl = form.get('step7.EscalationClause.MaximumOfferPrice');
    if (!purchaseCtrl || !maxCtrl) return null;

    const toNum = (v: any) => Number(String(v ?? '').replace(/[^\d.-]/g, ''));
    const purchase = toNum(purchaseCtrl.value);
    const maxOffer = toNum(maxCtrl.value);
    if (!isSelectCtrl?.value) return null;

    if (!isNaN(purchase) && !isNaN(maxOffer) && maxOffer <= purchase) {
      maxCtrl.setErrors({ ...(maxCtrl.errors || {}), maxByPurchase: { max: purchase, actual: maxOffer } });
    } else if (maxCtrl.hasError('maxByPurchase')) {
      const { maxByPurchase, ...rest } = maxCtrl.errors!;
      maxCtrl.setErrors(Object.keys(rest).length ? rest : null);
    }
    return null;
  };
