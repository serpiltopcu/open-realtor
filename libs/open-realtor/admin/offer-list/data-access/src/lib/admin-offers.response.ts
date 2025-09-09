export interface GetOfferListResponseModel {
  Id: number;
  UserId: number;
  UserName: string;
  PropertyAddress: string;
  CreatedDate: string;
  StatusKey: string;
  Status: string;
  PurchasePrice: number;
  OfferValidityDate: string;
  StatusReason: string;
}

export interface GetPdfResponseModel{
    File:string;
}

export interface GetOfferListResponseModel {
    File:string;
    ContentType:string;
    FileName:string;
    Type:string;
}
