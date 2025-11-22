import { FormGroup, Validators } from '@angular/forms';
import { setDefaultAdditionalDeposit } from './additional-deposit';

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
  const same = coBuyerGroup.get('IsSameAddressWithBuyer')!;
  const addr = coBuyerGroup.get('Address')!;
  const formControlsCoBuyerToValidate = [
    'FirstName',
    'LastName',
    'Email',
    'PhoneNumber',
    'IsSameAddressWithBuyer',
  ];
  const setAddrBySame = (sameVal: boolean) => {
    if (sameVal) {
      addr.clearValidators();
      addr.updateValueAndValidity({ emitEvent: false });
    } else {
      addr.enable({ emitEvent: false });
      addr.setValidators([Validators.required]);
      addr.updateValueAndValidity({ emitEvent: false });
    }
  };

  willBuy?.valueChanges.subscribe((val) => {
    if (val === true) {
      formControlsCoBuyerToValidate.forEach((ctrlName) => {
        const field = coBuyerGroup.get(ctrlName);

        if (field) {
          field.setValidators([Validators.required]);
          if (ctrlName === 'IsSameAddressWithBuyer') {
            const sameAddressCtrl = coBuyerGroup.get(
              'IsSameAddressWithBuyer'
            )?.value;
            setAddrBySame(val && sameAddressCtrl == 'true');
          }
        }
      });
    } else {
      coBuyerGroup.reset();
    }
  });

  same?.valueChanges.subscribe((val) => {
    setAddrBySame(val);
  });
}

export function wireAdditionalDepositRecalc(form: FormGroup) {
  const recalc = () => setDefaultAdditionalDeposit(form);
  form.get('step2.PurchasePrice')?.valueChanges.subscribe(recalc);
  form.get('step3.InitialDeposit')?.valueChanges.subscribe(recalc);
  recalc();
}
