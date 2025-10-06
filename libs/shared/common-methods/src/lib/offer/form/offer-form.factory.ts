import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  maxOfferNotExceedPurchase,
  rateRangeValidatorDynamic,
} from './offer-validators';
import { GetOfferDetailResponseModel } from '@open-realtor/open-realtor/offers/data-access/src';
import { bindOfferValidityDateChanges, getAmPmFromTime, getClosingTime } from '../dates/date-helpers';
import { GetProfileResponse } from '@open-realtor/open-realtor/login/data-access/src';
import { setupDynamicValidations } from './offer-dynamic-validation';

export function createOfferForm(
  fb: FormBuilder,
  getMinFromPrice: (p: number) => number
): FormGroup {
  const form = fb.group(
    {
      step0: fb.group({
        IHaveEnoughFund: [false, Validators.required],
        IHavePreApproval: [false, Validators.required],
      }),
      step1: fb.group({
        PropertyAddress: ['', Validators.required],
        PropertyUsingType: ['', Validators.required],
      }),
      step2: fb.group({
        PurchasePrice: ['', Validators.required],
        OfferValidityDate: [new Date(), Validators.required],
        OfferValidityTime: [
          '05:00',
          [
            Validators.required,
                Validators.pattern(/^(0[1-9]|1[0-2]):([0-5][0-9])$/),
          ],
        ],
        BuyerCommissionRate: [
          '2.5',
          [
            Validators.required,
            rateRangeValidatorDynamic('PurchasePrice', getMinFromPrice, 3.5),
          ],
        ],
        OfferValidityAmPm: ['PM', Validators.required],
        PayOptionType: ['', Validators.required],
        DownPayment: [
          '',
          [
            Validators.required,
            Validators.min(0),
            Validators.max(100),
            Validators.pattern(/^\d{1,3}([.,]\d{1,2})?$/),
          ],
        ],
      }),
      step3: fb.group({
        InitialDeposit: ['', Validators.required],
        AdditionalDeposit: ['', Validators.required],
      }),
      step4: fb.group({
        PSSignDate: ['', Validators.required],
        ClosingDate: ['', Validators.required],
        ClosingTime: [
          '05:00',
          [
            Validators.required,
            Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/),
          ],
        ],
        ClosingAmPm: ['PM', Validators.required],
      }),
      step5: fb.group({
        PreApprovalDocuments: [null, Validators.required],
        CheckDocuments: [null],
      }),
      step6: fb.group({
        Inspection: fb.group({
          IsSelect: [null, Validators.required],
          FromDate: [null],
          ToDate: [null],
          IsView: [false, Validators.requiredTrue],
          IsDefectAllowance: [false],
          DefectAllowance: [null],
        }),
        Mortgage: fb.group({
          IsSelect: [null, Validators.required],
          FromDate: [null],
          ToDate: [null],
        }),
        Pest: fb.group({
          IsSelect: [null, Validators.required],
          FromDate: [null],
          ToDate: [null],
        }),
        Radon: fb.group({
          IsSelect: [null, Validators.required],
          FromDate: [null],
          ToDate: [null],
        }),
        LeadPaint: fb.group({
          IsSelect: [null, Validators.required],
          IsView: [false, Validators.requiredTrue],
        }),
      }),
      step7: fb.group({
        CustomContingency: fb.group({
          IsSelect: [false, Validators.required],
          Address: [''],
        }),
        EscalationClause: fb.group({
          IsSelect: [null, Validators.required],
          MaximumOfferPrice: [''],
          IncrementAmount: [''],
        }),
      }),
      step8: fb.group({
        FirstName: ['', Validators.required],
        LastName: ['', Validators.required],
        Email: ['', Validators.required],
        PhoneNumber: ['', Validators.required],
        WillBuyWithSomeoneElse: [null, Validators.required],
        Address: ['', Validators.required],
        SignatureImage: [''],
        SignedAt: [null],
        CoBuyer: fb.group({
          FirstName: [''],
          LastName: [''],
          Email: [''],
          PhoneNumber: [''],
          IsSameAddressWithBuyer: [true],
          Address: [''],
        }),
      }),
      step9: fb.group({
        ReferralSource: ['', Validators.required],
        ReferralSourceOther: [''],
      }),
    },
    { validators: [maxOfferNotExceedPurchase()] }
  );
  return form;
}

export function patchOfferForm(
    fb: FormBuilder,
  data: GetOfferDetailResponseModel,
  isDetail = false,
  userProfile:GetProfileResponse |null,
    getMinFromPrice: (p: number) => number
): FormGroup {
  const offerForm = fb.group(
    {
      step1: fb.group({
        PropertyAddress: [data.PropertyAddress, Validators.required],
        PropertyUsingType: [data.PropertyUsingTypeKey, Validators.required],
      }),
      step2: fb.group({
        PurchasePrice: [data.PurchasePrice, Validators.required],
        OfferValidityDate: [data.OfferValidityDate, Validators.required],
        OfferValidityTime: [getClosingTime(data.OfferValidityTime), Validators.required],
        OfferValidityAmPm: [getAmPmFromTime(data.OfferValidityTime), Validators.required],
        // Not: BuyerCommissionRate’nin min% validasyonu init’te dinamik hesaplanıyorsa
        // burada standart required bırakabilir veya dinamik olanını tekrar bağlayabilirsin.
        BuyerCommissionRate: [data.BuyerCommissionRate, [Validators.required,rateRangeValidatorDynamic('PurchasePrice', getMinFromPrice, 3.5),]],
        PayOptionType: [data.PayOptionTypeKey, Validators.required],
        DownPayment: [
          data.DownPayment?.toString(),
          [Validators.required, Validators.min(0), Validators.max(100), Validators.pattern(/^\d{1,3}([.,]\d{1,2})?$/)],
        ],
      }),
      step3: fb.group({
        InitialDeposit: [data.InitialDeposit, Validators.required],
        AdditionalDeposit: [data.AdditionalDeposit, Validators.required],
      }),
      step4: fb.group({
        PSSignDate: [data.PSSignDate, Validators.required],
        ClosingDate: [data.ClosingDate, Validators.required],
        ClosingTime: [getClosingTime(data.ClosingTime), Validators.required],
        ClosingAmPm: [getAmPmFromTime(data.ClosingTime), Validators.required],
      }),
      step5: fb.group({
        PreApprovalDocuments: [data.PreApprovalDocuments, Validators.required],
        CheckDocuments: [data.CheckDocuments],
      }),
      step6: fb.group({
        Inspection: fb.group({
          IsSelect: [data.ContingencyData?.Inspection?.IsSelect, Validators.required],
          IsView: [false, Validators.requiredTrue],
          FromDate: [data.ContingencyData?.Inspection?.FromDate],
          ToDate: [data.ContingencyData?.Inspection?.ToDate],
          IsDefectAllowance: [data.ContingencyData?.Inspection?.IsDefectAllowance ?? false],
          DefectAllowance: [data.ContingencyData?.Inspection?.DefectAllowance],
        }),
        Mortgage: fb.group({
          IsSelect: [data.ContingencyData?.Mortgage?.IsSelect, Validators.required],
          FromDate: [data.ContingencyData?.Mortgage?.FromDate],
          ToDate: [data.ContingencyData?.Mortgage?.ToDate],
        }),
        Pest: fb.group({
          IsSelect: [data.ContingencyData?.Pest?.IsSelect, Validators.required],
          FromDate: [data.ContingencyData?.Pest?.FromDate],
          ToDate: [data.ContingencyData?.Pest?.ToDate],
        }),
        Radon: fb.group({
          IsSelect: [data.ContingencyData?.Radon?.IsSelect, Validators.required],
          FromDate: [data.ContingencyData?.Radon?.FromDate],
          ToDate: [data.ContingencyData?.Radon?.ToDate],
        }),
        LeadPaint: fb.group({
          IsSelect: [data.ContingencyData?.LeadPaint?.IsSelect, Validators.required],
          IsView: [false, Validators.requiredTrue],
        }),
      }),
      step7: fb.group({
        CustomContingency: fb.group({
          IsSelect: [data.ContingencyData?.CustomContingency?.IsSelect, Validators.required],
          Address: [data.ContingencyData?.CustomContingency?.Address],
        }),
        EscalationClause: fb.group({
          IsSelect: [data.EscalationClause?.IsSelect ?? false, Validators.required],
          MaximumOfferPrice: [data.EscalationClause?.MaximumOfferPrice],
          IncrementAmount: [data.EscalationClause?.IncrementAmount],
        }),
      }),
      step8: fb.group({
        FirstName: [data.Buyer?.FirstName ?? userProfile?.FirstName, Validators.required],
        LastName: [data.Buyer?.LastName ?? userProfile?.LastName, Validators.required],
        Email: [data.Buyer?.Email ?? userProfile?.Email, Validators.required],
        PhoneNumber: [data.Buyer?.PhoneNumber ?? userProfile?.PhoneNumber, Validators.required],
        WillBuyWithSomeoneElse: [data.Buyer?.WillBuyWithSomeoneElse, Validators.required],
        Address: [data.Buyer?.Address ?? userProfile?.Address, Validators.required],
        CoBuyer: fb.group({
          FirstName: [data.CoBuyer?.FirstName],
          LastName: [data.CoBuyer?.LastName],
          Email: [data.CoBuyer?.Email],
          PhoneNumber: [data.CoBuyer?.PhoneNumber],
          IsSameAddressWithBuyer: [data.CoBuyer?.IsSameAddressWithBuyer],
          Address: [data.CoBuyer?.Address],
        }),
      }),
      step9: fb.group({
        ReferralSource: ['', Validators.required],
        ReferralSourceOther: [null],
      }),
    },
    { validators: [maxOfferNotExceedPurchase()] }
  );

  // Dinamik zorunluluklar
  setupDynamicValidations(offerForm, isDetail);

  // Tarihe bağlı alanları zincirle
  bindOfferValidityDateChanges(offerForm);

  return offerForm;
}