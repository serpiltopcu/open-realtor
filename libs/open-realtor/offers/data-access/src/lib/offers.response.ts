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
    IsDraft:boolean;
}

export interface GetOfferDetailResponseModel extends OfferDataModel{
    Id:string
}
