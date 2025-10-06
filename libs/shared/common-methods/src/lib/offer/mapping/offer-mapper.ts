// shared/offer/mapping/offer-mapper.ts
import { OfferRequestModel } from '@open-realtor/open-realtor/form/data-access/src';
import { convertPriceToNumber } from '../calc/money';

export function toOfferModel(form: any, selectedPreApprovalFiles: any[], selectedFiles: any[]): OfferRequestModel {
  const v = form.value;
  return {
    PropertyUsingTypeKey: v.step1.PropertyUsingType,
    PropertyAddress: v.step1.PropertyAddress,
    PurchasePrice: convertPriceToNumber(v.step2.PurchasePrice),
    OfferValidityDate: v.step2.OfferValidityDate ? new Date(v.step2.OfferValidityDate).toISOString() : null,
    OfferValidityTime: `${v.step2.OfferValidityTime} ${v.step2.OfferValidityAmPm}`,
    PayOptionTypeKey: v.step2.PayOptionType,
    BuyerCommissionRate: v.step2.BuyerCommissionRate.toString(),
    DownPayment: convertPriceToNumber(v.step2.DownPayment),
    InitialDeposit: convertPriceToNumber(v.step3.InitialDeposit),
    AdditionalDeposit: convertPriceToNumber(v.step3.AdditionalDeposit),
    PSSignDate: v.step4.PSSignDate ? new Date(v.step4.PSSignDate).toISOString() : null,
    ClosingDate: v.step4.ClosingDate ? new Date(v.step4.ClosingDate).toISOString() : null,
    ClosingTime: `${v.step4.ClosingTime} ${v.step4.ClosingAmPm}`,
    PreApprovalDocuments: selectedPreApprovalFiles,
    CheckDocuments: selectedFiles,
    ContingencyData: {
      Mortgage: {
        IsSelect: v.step6.Mortgage.IsSelect || false,
        FromDate: new Date(v.step6.Mortgage.FromDate).toISOString(),
        ToDate: new Date(v.step6.Mortgage.ToDate).toISOString(),
      },
      Inspection: {
        IsSelect: v.step6.Inspection.IsSelect || false,
        FromDate: new Date(v.step6.Inspection.FromDate).toISOString(),
        ToDate: new Date(v.step6.Inspection.ToDate).toISOString(),
        IsDefectAllowance: v.step6.Inspection.IsDefectAllowance || false,
        DefectAllowance: convertPriceToNumber(v.step6.Inspection.DefectAllowance),
      },
      Pest: {
        IsSelect: v.step6.Pest.IsSelect || false,
        FromDate: new Date(v.step6.Pest.FromDate).toISOString(),
        ToDate: new Date(v.step6.Pest.ToDate).toISOString(),
      },
      Radon: {
        IsSelect: v.step6.Radon.IsSelect || false,
        FromDate: new Date(v.step6.Radon.FromDate).toISOString(),
        ToDate: new Date(v.step6.Radon.ToDate).toISOString(),
      },
      LeadPaint: { IsSelect: v.step6.LeadPaint.IsSelect || false },
      CustomContingency: {
        IsSelect: v.step7.CustomContingency.IsSelect || false,
        Address: v.step7.CustomContingency.Address,
      },
    },
    EscalationClause: {
      IsSelect: v.step7.EscalationClause.IsSelect,
      MaximumOfferPrice: convertPriceToNumber(v.step7.EscalationClause.MaximumOfferPrice),
      IncrementAmount: convertPriceToNumber(v.step7.EscalationClause.IncrementAmount),
    },
    Buyer: {
      WillBuyWithSomeoneElse: v.step8.WillBuyWithSomeoneElse,
      FirstName: v.step8.FirstName,
      LastName: v.step8.LastName,
      Email: v.step8.Email,
      PhoneNumber: v.step8.PhoneNumber,
      Address: v.step8.Address,
      FullName: `${v.step8.FirstName} ${v.step8.LastName}`,
    },
    CoBuyer: {
      FirstName: v.step8.CoBuyer.FirstName,
      LastName: v.step8.CoBuyer.LastName,
      Email: v.step8.CoBuyer.Email,
      PhoneNumber: v.step8.CoBuyer.PhoneNumber,
      IsSameAddressWithBuyer: v.step8.CoBuyer.IsSameAddressWithBuyer,
      Address: v.step8.CoBuyer.Address,
      FullName: `${v.step8.CoBuyer.FirstName} ${v.step8.CoBuyer.LastName}`,
    },
  }  as OfferRequestModel;
}

// export function toOfferModelForDraft(form: any, selectedPreApprovalFiles?: any[] | null, selectedFiles?: any[] | null):OfferRequestModel {
//   const v = form.value;
//   return {
//     PropertyAddress: v.step1.PropertyAddress,
//     PropertyUsingTypeKey: v.step1.PropertyUsingType,
//     PurchasePrice: convertPriceToNumber(v.step2.PurchasePrice),
//     OfferValidityDate: v.step2.OfferValidityDate,
//     OfferValidityTime: `${v.step2.OfferValidityTime}${v.step2.OfferValidityAmPm}`,
//     PayOptionTypeKey: v.step2.PayOptionType,
//     BuyerCommissionRate: v.step2.BuyerCommissionRate,
//     DownPayment: v.step2.DownPayment,
//     InitialDeposit: convertPriceToNumber(v.step3.InitialDeposit),
//     AdditionalDeposit: convertPriceToNumber(v.step3.AdditionalDeposit),
//     PSSignDate: v.step4.PSSignDate,
//     ClosingDate: v.step4.ClosingDate,
//     ClosingTime: `${v.step4.ClosingTime}${v.step4.ClosingAmPm}`,
//     PreApprovalDocuments: selectedPreApprovalFiles,
//     CheckDocuments: selectedFiles,
//     ContingencyData: {
//       Mortgage: { IsSelect: v.step6.Mortgage.IsSelect || false, FromDate: v.step6.Mortgage.FromDate, ToDate: v.step6.Mortgage.ToDate },
//       Inspection: {
//         IsSelect: v.step6.Inspection.IsSelect || false,
//         FromDate: v.step6.Inspection.FromDate,
//         ToDate: v.step6.Inspection.ToDate,
//         IsDefectAllowance: v.step6.Inspection.IsDefectAllowance,
//         DefectAllowance: v.step6.Inspection.DefectAllowance,
//       },
//       Pest: { IsSelect: v.step6.Pest.IsSelect || false, FromDate: v.step6.Pest.FromDate, ToDate: v.step6.Pest.ToDate },
//       Radon: { IsSelect: v.step6.Radon.IsSelect || false, FromDate: v.step6.Radon.FromDate, ToDate: v.step6.Radon.ToDate },
//       LeadPaint: { IsSelect: v.step6.LeadPaint.IsSelect || false },
//       CustomContingency: { IsSelect: v.step7.CustomContingency.IsSelect, Address: v.step7.CustomContingency.Address },
//     },
//     EscalationClause: {
//       IsSelect: v.step7.EscalationClause.IsSelect,
//       MaximumOfferPrice: convertPriceToNumber(v.step7.EscalationClause.MaximumOfferPrice),
//       IncrementAmount: convertPriceToNumber(v.step7.EscalationClause.IncrementAmount),
//     },
//     Buyer: {
//       WillBuyWithSomeoneElse: v.step8.WillBuyWithSomeoneElse,
//       FirstName: v.step8.FirstName,
//       LastName: v.step8.LastName,
//       Email: v.step8.Email,
//       PhoneNumber: v.step8.PhoneNumber,
//       Address: v.step8.Address,
//       FullName: `${v.step8.FirstName} ${v.step8.LastName}`,
//       SignatureImage: v.step8.SignatureImage,
//     },
//     CoBuyer: {
//       FirstName: v.step8.CoBuyer.FirstName,
//       LastName: v.step8.CoBuyer.LastName,
//       Email: v.step8.CoBuyer.Email,
//       PhoneNumber: v.step8.CoBuyer.PhoneNumber,
//       IsSameAddressWithBuyer: v.step8.CoBuyer.IsSameAddressWithBuyer,
//       Address: v.step8.CoBuyer.Address,
//       FullName: `${v.step8.CoBuyer.FirstName} ${v.step8.CoBuyer.LastName}`,
//     },
//     ReferralSource: v.ReferralSource,
//     ReferralSourceOther: v.ReferralSourceOther,
//   } as OfferRequestModel;
//}
