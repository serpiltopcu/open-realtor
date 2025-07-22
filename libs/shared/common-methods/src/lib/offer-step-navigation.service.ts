import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({ providedIn: 'root' })
export class StepNavigationService {

  /** Mevcut step için FormGroup’u döner */
  getStepGroup(form: FormGroup, step: number): FormGroup | null {
    return form.get(`step${step}`) as FormGroup;
  }

  /** Mevcut step formunu ve fiyat validasyonlarını kontrol eder */
  validateStep(form: FormGroup, step: number): boolean {
    const stepGroup = this.getStepGroup(form, step);
    if (!stepGroup) return false;

    if (!stepGroup.valid) {
      stepGroup.markAllAsTouched();
      return false;
    }

    return this.checkStepPriceValidations(form, step);
  }

  /** Step bazlı fiyat validasyonlarını kontrol eder */
  private checkStepPriceValidations(form: FormGroup, step: number): boolean {
    const priceInvalid = (path: string) => {
      const val = form.get(path)?.value;
      return val === '$' || val === '$0';
    };

    switch (step) {
      case 2:
        return !priceInvalid('step2.PurchasePrice');

      case 3:
        return !priceInvalid('step3.AdditionalDeposit') &&
               !priceInvalid('step3.InitialDeposit');

      case 6:
        if (form.get('step6.Inspection.IsSelect')?.value) {
          return !priceInvalid('step6.Inspection.DefectAllowance');
        }
        return true;

      case 7:
        if (form.get('step7.EscalationClause.IsSelect')?.value) {
          return !priceInvalid('step7.EscalationClause.MaximumOfferPrice') &&
                 !priceInvalid('step7.EscalationClause.IncrementAmount');
        }
        return true;

      default:
        return true;
    }
  }

  /** Progress bar hesaplama */
  getProgress(currentStep: number, totalSteps: number): number {
    return ((currentStep) / totalSteps) * 100;
  }

  /** Step ileri gitme */
  goNextStep(currentStep: number, totalSteps: number): number {
    if (currentStep >= totalSteps) return currentStep; 
    return currentStep + 1;
  }

  /** Step geri gitme */
  goPrevStep(currentStep: number): number {
    return currentStep > 0 ? currentStep - 1 : 0;
  }
}
