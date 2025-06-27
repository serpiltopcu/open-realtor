export interface OfferRequestModel extends OfferDataModel{
}

export interface OfferDataModel {
  PropertyAddress: string ;
  PropertyUsingTypeKey: string ;
  PurchasePrice: number ;
  OfferValidityDate: string ;
  OfferValidityTime: string ;
  PayOptionTypeKey: string ;
  DownPayment: number ;
  InitialDeposit: number ;
  AdditionalDeposit: number ;
  PSSignDate: string ;
  ClosingDate: string ;
  ClosingTime: string ;
  PreApprovalDocuments: AttachmentModel[] ;
  InitialDepositDocuments: AttachmentModel[] ;
  ContingencyData: ContingencyModel ;
  EscalationClause: { IsSelect: boolean, MaximumOfferPrice: number, IncrementAmount: number };
  Buyer: BuyerModel ;
  CoBuyer: CoBuyerModel ;
  ReferralSource: string ;
  ReferralSourceOther: string ;
}


export interface ContingencyModel {
  Inspection: ContingencyInfoModel & { DefectAllowance: string, IsDefectAllowance: boolean };
  Mortgage: ContingencyInfoModel;
  Pest: ContingencyInfoModel;
  Radon: ContingencyInfoModel;
  LeadPaint: { IsSelect: boolean };
  CustomContingency: { IsSelect: boolean, Address: string };
}

export interface CoBuyerModel extends BuyerInfoModel {
  IsSameAddressWithBuyer: boolean;
}

export interface BuyerModel extends BuyerInfoModel {
  WillBuyWithSomeoneElse: boolean;
  SignatureImage: string;
  SignedAt: string;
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
  File: string;
  ContentType: string;
  FileName: string;
}