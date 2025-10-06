export interface OfferRequestModel extends OfferDataModel {}

export interface AddDraftRequestModel extends OfferDataModel {
  DraftId?: string | null;
  IsDraft: boolean;
  CurrentStep: number;
}

export interface OfferDataModel {
  PropertyAddress: string;
  PropertyUsingTypeKey: string;
  PurchasePrice: number;
  OfferValidityDate: string;
  OfferValidityTime: string;
  PayOptionTypeKey: string;
  BuyerCommissionRate: string;
  DownPayment: number;
  InitialDeposit: number;
  AdditionalDeposit: number;
  PSSignDate: string;
  ClosingDate: string;
  ClosingTime: string;
  PreApprovalDocuments?: AttachmentModel[] | null;
  CheckDocuments?: AttachmentModel[] | null;
  ContingencyData?: ContingencyModel | null;
  EscalationClause?: {
    IsSelect: boolean;
    MaximumOfferPrice: number;
    IncrementAmount: number;
  } | null;
  Buyer?: BuyerModel | null;
  CoBuyer?: CoBuyerModel | null;
  ReferralSource: string;
  ReferralSourceOther: string;
  StatusKey?: string;
}

export interface ContingencyModel {
  Inspection: ContingencyInfoModel & {
    DefectAllowance: number;
    IsDefectAllowance: boolean;
  };
  Mortgage: ContingencyInfoModel;
  Pest: ContingencyInfoModel;
  Radon: ContingencyInfoModel;
  LeadPaint: { IsSelect: boolean };
  CustomContingency: { IsSelect: boolean; Address: string };
}

export interface CoBuyerModel extends BuyerInfoModel {
  IsSameAddressWithBuyer: boolean;
}

export interface BuyerModel extends BuyerInfoModel {
  WillBuyWithSomeoneElse: boolean;
}

export interface BuyerInfoModel {
  FirstName: string;
  LastName: string;
  Email: string;
  PhoneNumber: string;
  Address: string;
  FullName: string;
}

export interface ContingencyInfoModel {
  IsSelect: boolean;
  FromDate: string;
  ToDate: string;
}

export interface AttachmentModel {
  Id?: string;
  DocumentId?: string;
  File?: string;
  ContentType?: string;
  FileName?: string;
}

export interface AddPhoneVerificationRequestModel {
  PhoneNumber: string;
}

export interface AddRatingRequestModel {
  Rating: number;
  Comment: string;
}

export interface UploadOfferDocumentRequestModel {
    File: File;
    OfferId: string;
    TypeKey: string;
}