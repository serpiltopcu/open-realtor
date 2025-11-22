import { OfferDataModel } from '@open-realtor/open-realtor/form/data-access/src';

export interface GetOfferListResponseModel {
  Id: number;
  IdStr: string;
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

export interface GetOfferDocumentListResponseModel {
    File:string;
    ContentType:string;
    FileName:string;
    Type:string;
}

export interface GetOfferDetailResponseModel extends OfferDataModel{
    Id:string;
    IsFirstOffer:boolean;
}
