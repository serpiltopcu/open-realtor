import { AttachmentModel, BuyerModel, CoBuyerModel, ContingencyModel } from "./form.request";

export interface TooltipContent {
  text: string;
  link?: string;
  name: string;
}


export interface OfferDataForViewModel {
  PropertyAddress: string;
  PropertyUsingTypeKey: string;
  PurchasePrice: string;
  OfferValidityDate: string;
  OfferValidityTime: string;
  PayOptionTypeKey: string;
  DownPaymentPercent: string;
  InitialDeposit: string;
  AdditionalDeposit: string;
  PSSignDate: string;
  ClosingDate: string;
  ClosingTime: string;
  PreApprovalDocuments: AttachmentModel[];
  InitialDepositDocuments: AttachmentModel[];
  ContingencyList: ContingencyModel;
  EscalationClause: { IsSelect: boolean, MaximumOfferPrice: string, IncrementAmount: string }
  Buyer: BuyerModel;
  CoBuyer: CoBuyerModel;
  ReferralSource: string;
  ReferralSourceOther: string;
}

export interface DocumentItem {
  Id: string;
  File: string;
  ContentType: string;
  FileName: string;
  UploadDate: Date;
  Selected: boolean;
}