export class OfferRequestModel {
  PropertyAddress = '';
  PropertyUsingType = '';
  PurchasePrice = 0;
  OfferValidityDate? = '';
  UseLoan = false;
  DownPayment = 0;
  InitialDeposit = 0;
  AdditionalDeposit = 0;
  PSSignDate = '';
  ClosingDate? = '';
  PreApprovalDocuments: AttachmentModel[] = [];
  InitialDepositDocuments: AttachmentModel[] = [];
  Contingency: ContingencyModel = {} as ContingencyModel;
  EscalationClause: { IsSelect: boolean, MaximumOfferPrice: number, IncrementAmount: number } = { IsSelect: false, MaximumOfferPrice: 0, IncrementAmount: 0 };
  FirstName = '';
  LastName = '';
  Email = '';
  PhoneNumber = '';
  BuyerWithSomeone = false;
  Address = '';
  CoBuyer: CoBuyerModel = {} as CoBuyerModel;
  ReferralSource = '';
  constructor(init?: Partial<OfferRequestModel>) {
    Object.assign(this, init);
  }
}

export interface CoBuyerModel {
  FirstName: string;
  LastName: string;
  Email: string;
  PhoneNumber: string;
  IsSameAddressWithBuyer: boolean;
  Address: string;
}

export interface ContingencyModel {
  Inspection: ContingencyInfoModel & { DefectAllowance: number, IsDefectAllowance: boolean };
  Mortgage: ContingencyInfoModel;
  Pest: ContingencyInfoModel;
  Radon: ContingencyInfoModel;
  LeadPaint: { IsSelect: boolean };
  OtherContingency: { IsSelect: boolean, Address: string };
}

export interface ContingencyInfoModel {
  IsSelect: boolean;
  FromDate: Date | null;
  ToDate: Date | null;
}

export interface AttachmentModel {
  Base64: string;
  ContentType: string;
  FileName: string;
}