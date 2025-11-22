import { OfferDataModel } from '@open-realtor/open-realtor/form/data-access/src';

export interface GetOfferListResponseModel  {
    PropertyAddress: string;
    List: OfferListInfoResponseModel[];
}

export interface OfferListInfoResponseModel {
    Id:string;
    PurchasePrice: number;
    OfferValidityDate: string;
    CreatedDate: string;
    Status: string;
    StatusKey: string;
    StatusReason: string;
    IsDraft:boolean;
    IsCoBuyer:boolean;
}

export interface GetOfferDetailResponseModel extends OfferDataModel{
    Id:string;
    IsEditable?:boolean | null;
    IsAdmin?:boolean | null;
    IsFirstOffer?:boolean | null;
}

export interface GetPdfDocumentResponseModel{
    File:string;
    MAFile:string;
    IsFirstOffer:boolean;
    PdfName:string;
    IsEditable?:boolean | null;
}

export interface GetOfferDocumentListResponseModel {
    File:string;
    ContentType:string;
    FileName:string;
    Type:string;
}
