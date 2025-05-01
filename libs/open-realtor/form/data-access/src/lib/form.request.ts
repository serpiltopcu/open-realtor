export class OfferRequestModel {
    PropertyAddress = '';
    PropertyUsingType = '';
    PurchasePrice = 0;
    OfferValidityDate = '';
    UseLoan = false;
    DownPayment = 0;
    InitialDeposit = 0;
    AdditionalDeposit = 0;
    PSSignDate = '';
    PSSignDateStr = '';
    ClosingDate = '';
    PreApprovalDocuments: AttachmentModel[] = [];
    InitialDepositDocuments: AttachmentModel[] = [];
    Contingency: ContingencyModel = {} as ContingencyModel;
    EscalationClause: { IsSelect: boolean, MaximumOfferPrice: string, IncrementAmount: string } = { IsSelect: false, MaximumOfferPrice: '', IncrementAmount: '' };
    FirstName = '';
    LastName = '';
    Email = '';
    PhoneNumber = '';
    BuyerWithSomeone = false;
    Address = '';
  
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
    OtherContingency: { IsSelect: boolean, Address: string };
  }
  
  export interface ContingencyInfoModel {
    IsSelect: boolean;
    LoanApplicationDate: Date | null;
    LoanCommitmentDate: Date | null;
  }
  
  export interface AttachmentModel {
    File: string;
    ContentType: string;
    FileName: string;
  }