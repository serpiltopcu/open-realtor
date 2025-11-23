import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { setDefaultAdditionalDeposit } from './additional-deposit';
const PHONE_NUMBER_PATTERN = /^\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}$/;

export function bindDynamicValidation(
  parent: FormGroup,
  trigger: string,
  requiredFields: string[]
) {
  parent.get(trigger)?.valueChanges.subscribe((selected) => {
    requiredFields.forEach((field) => {
      const ctrl = parent.get(field);
      if (!ctrl) return;
      if (selected) ctrl.setValidators([Validators.required]);
      else ctrl.clearValidators();
      ctrl.updateValueAndValidity();
    });
  });
}

export function setupDynamicValidations(form: FormGroup, isDetail = false) {
  const step9 = form.get('step9') as FormGroup;
  const referralSource = step9.get('ReferralSource');
  const referralOther = step9.get('ReferralSourceOther');

  if (isDetail) {
    referralSource?.clearValidators();
    referralOther?.clearValidators();
  } else {
    referralSource?.valueChanges.subscribe((value) => {
      if (value === 'other')
        referralOther?.setValidators([Validators.required]);
      else referralOther?.clearValidators();
      referralOther?.updateValueAndValidity();
    });
  }

  const configs = [
    {
      path: 'step6.Inspection',
      trigger: 'IsSelect',
      fields: ['FromDate', 'ToDate'],
    },
    {
      path: 'step6.Inspection',
      trigger: 'IsDefectAllowance',
      fields: ['DefectAllowance'],
    },
    {
      path: 'step6.Mortgage',
      trigger: 'IsSelect',
      fields: ['FromDate', 'ToDate'],
    },
    { path: 'step6.Pest', trigger: 'IsSelect', fields: ['FromDate', 'ToDate'] },
    {
      path: 'step6.Radon',
      trigger: 'IsSelect',
      fields: ['FromDate', 'ToDate'],
    },
    {
      path: 'step7.CustomContingency',
      trigger: 'IsSelect',
      fields: ['Address'],
    },
    {
      path: 'step7.EscalationClause',
      trigger: 'IsSelect',
      fields: ['MaximumOfferPrice', 'IncrementAmount'],
    },
  ];

  configs.forEach((cfg) =>
    bindDynamicValidation(
      form.get(cfg.path) as FormGroup,
      cfg.trigger,
      cfg.fields
    )
  );

  if (!isDetail) {
    const cc = form.get('step7.CustomContingency') as FormGroup | null;
    const isSelect = cc?.get('IsSelect');
    const address = cc?.get('Address');
    const maxLen140 = Validators.maxLength(140);
    const apply = (on: boolean) => {
      if (!address) return;
      if (on) address.addValidators(maxLen140);
      else address.removeValidators(maxLen140);
      address.updateValueAndValidity({ emitEvent: false });
    };
    apply(!!isSelect?.value);
    isSelect?.valueChanges.subscribe((v) => apply(!!v));
  }

  const step2 = form.get('step2') as FormGroup;
  step2.get('PayOptionType')?.valueChanges.subscribe((val) => {
    const down = step2.get('DownPayment');
    if (val === 'Loan') down?.setValidators([Validators.required]);
    else down?.clearValidators();
    down?.updateValueAndValidity();
  });

   const step8 = form.get('step8') as FormGroup;
    const willBuy = step8.get('WillBuyWithSomeoneElse');
    const coBuyerGroup = step8.get('CoBuyer') as FormGroup;
    const same = coBuyerGroup.get('IsSameAddressWithBuyer');
    const addr = coBuyerGroup.get('Address');

    const formControlsCoBuyerToValidate = [
      'FirstName',
      'LastName',
      'Email',
      'PhoneNumber',
      'IsSameAddressWithBuyer',
      'Address'
    ];

   const setAddrBySame = (sameVal: boolean) => {
      if (sameVal === false) { 
        addr?.enable({ emitEvent: false });
        addr?.setValidators([Validators.required]);
        addr?.updateValueAndValidity({ emitEvent: false });
      } else {
        addr?.clearValidators();
        addr?.updateValueAndValidity({ emitEvent: false });
      }
    };

    // 1. Co-Buyer Durumu Değiştiğinde (Yes/No)
    willBuy?.valueChanges.pipe(debounceTime(10)).subscribe((val: boolean | null) => {
      // Değerin boolean olup olmadığını kontrol et
      if (val === true) {

        formControlsCoBuyerToValidate.forEach((ctrlName) => {
          const field = coBuyerGroup.get(ctrlName);

          if (field) {
            let validators = [Validators.required];

            // Telefon Numarası için Regex ekleniyor
            if (ctrlName === 'PhoneNumber') {
              validators.push(Validators.pattern(PHONE_NUMBER_PATTERN));
            } 
            // Email için email validasyonu
            if (ctrlName === 'Email') {
               validators.push(Validators.email);
            }

            field.setValidators(validators);
            field.updateValueAndValidity({ emitEvent: false });
          }
        });

        // Adres durumunu kontrol et (DÜZELTME: boolean karşılaştırması)
        setAddrBySame(same?.value === true);

      } else {
        coBuyerGroup.reset({ value: { IsSameAddressWithBuyer: true } , emitEvent: false }); 

        // CoBuyer olmadığı durumda Address'i ve diğer alanları tekrar temizle (sadece reset değil)
        formControlsCoBuyerToValidate.forEach((ctrlName) => {
          coBuyerGroup.get(ctrlName)?.clearValidators();
          coBuyerGroup.get(ctrlName)?.updateValueAndValidity({ emitEvent: false });
        });
      }
    });

    same?.valueChanges.pipe(debounceTime(10)).subscribe((val: boolean) => {
      if (willBuy?.value === true) { 
        setAddrBySame(val);
      }
    });

    const buyerEmail = step8.get('Email');
    const coBuyerEmail = coBuyerGroup.get('Email');

     buyerEmail?.valueChanges.pipe(debounceTime(10)).subscribe(() => {
        step8.updateValueAndValidity();
    });
    
    coBuyerEmail?.valueChanges.pipe(debounceTime(10)).subscribe(() => {
        step8.updateValueAndValidity();
    });
}

export const emailsMustBeDifferent: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const buyerEmailControl = control.get('step8.Email');
  const coBuyerEmailControl = control.get('step8.CoBuyer.Email');

  // Kontrollerden herhangi biri mevcut değilse veya CoBuyer alanı devre dışıysa
  if (!buyerEmailControl || !coBuyerEmailControl || coBuyerEmailControl.disabled) {
    return null; // Validasyonu atla
  }

  const buyerEmail = buyerEmailControl.value as string;
  const coBuyerEmail = coBuyerEmailControl.value as string;

  // Her iki e-posta da girilmişse ve aynıysa hata döndür
  if (buyerEmail && coBuyerEmail && buyerEmail.toLowerCase() === coBuyerEmail.toLowerCase()) {
    // Co-Buyer e-posta alanında hata mesajını göstermek için
    coBuyerEmailControl.setErrors({ ...coBuyerEmailControl.errors, emailsDoNotMatch: true }); 
    return { emailsDoNotMatch: true };
  } else {
    // E-postalar farklıysa veya birisi eksikse, hatayı temizle
    // Eğer başka bir hata varsa (örneğin 'required'), onu koru
    if (coBuyerEmailControl.errors && coBuyerEmailControl.errors['emailsDoNotMatch']) {
      delete coBuyerEmailControl.errors['emailsDoNotMatch'];
      // Başka hata yoksa null yap
      if (Object.keys(coBuyerEmailControl.errors).length === 0) {
        coBuyerEmailControl.setErrors(null);
      }
    }
  }

  return null;
};

export function wireAdditionalDepositRecalc(form: FormGroup) {
  const recalc = () => setDefaultAdditionalDeposit(form);
  form.get('step2.PurchasePrice')?.valueChanges.subscribe(recalc);
  form.get('step3.InitialDeposit')?.valueChanges.subscribe(recalc);
  recalc();
}
