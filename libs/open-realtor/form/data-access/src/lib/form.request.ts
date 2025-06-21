import { expand } from "rxjs";

export class OfferRequestModel {
  PropertyAddress = '';
  PropertyUsingType = '';
  PurchasePrice = '';
  OfferValidityDate = '';
  OfferValidityTime = '';
  UseLoan = false;
  DownPayment = '';
  InitialDeposit ='';
  AdditionalDeposit ='';
  PSSignDate = '';
  ClosingDate = '';
  ClosingTime = '';
  PreApprovalDocuments: AttachmentModel[] = [];
  InitialDepositDocuments: AttachmentModel[] = [];
  ContingencyList: ContingencyModel = {} as ContingencyModel;
  CustomandEscalationClause: {
    EscalationClause: { IsSelect: boolean, MaximumOfferPrice: string, IncrementAmount: string };
    CustomContingency: { IsSelect: boolean[], Address: string };
  } = {
      EscalationClause: { IsSelect: false, MaximumOfferPrice: '', IncrementAmount: '' },
      CustomContingency: { IsSelect: [false], Address: '' }
    };
  Buyer: BuyerModel = {} as BuyerModel;
  CoBuyer: CoBuyerModel = {} as CoBuyerModel;
  ReferralSource: string = '';
  ReferralSourceOther: string = '';
  constructor(init?: Partial<OfferRequestModel>) {
    Object.assign(this, init);
  }
}

export interface ContingencyModel {
  Inspection: ContingencyInfoModel & { DefectAllowance: string, IsDefectAllowance: boolean };
  Mortgage: ContingencyInfoModel;
  Pest: ContingencyInfoModel;
  Radon: ContingencyInfoModel;
  LeadPaint: { IsSelect: boolean };
}

export interface CoBuyerModel extends BuyerInfoModel {
  IsSameAddressWithBuyer: boolean;
}

export interface BuyerModel extends BuyerInfoModel {
  WillBuyWithSomeoneElse: boolean;  
  SignatureImage: string;
  SignedAt: Date | null;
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
  FromDate: Date | null;
  ToDate: Date | null;
}

export interface AttachmentModel {
  File: string;
  ContentType: string;
  FileName: string;
}