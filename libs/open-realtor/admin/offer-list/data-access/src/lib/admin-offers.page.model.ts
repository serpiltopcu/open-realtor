import {
OfferStatusEnumModel
} from '@shared/common-methods';

export const OFFER_STATUS_LABELS: Record<OfferStatusEnumModel, string> = {
  [OfferStatusEnumModel.Draft]: "Draft",
  [OfferStatusEnumModel.WaitingCoBuyerSignature]: "Waiting for Co-buyer’s Signature",
  [OfferStatusEnumModel.Received]: "Received",
  [OfferStatusEnumModel.Submitted]: "Submitted",
  [OfferStatusEnumModel.Accepted]: "Accepted",
  [OfferStatusEnumModel.AcceptedAsBackup]: "Accepted As Backup",
  [OfferStatusEnumModel.Rejected]: "Rejected",
  [OfferStatusEnumModel.CounterOffer]: "Counter Offer",
};