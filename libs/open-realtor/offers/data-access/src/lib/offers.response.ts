import { OfferDataModel } from '@open-realtor/open-realtor/form/data-access/src';

export interface GetOfferListResponseModel extends OfferListInfoResponseModel {
    PropertyAddress: string;
    List: OfferListInfoResponseModel[];
}

export interface OfferListInfoResponseModel {
    Id:string;
    PurchasePrice: number;
    OfferValidityDate: string;
    CreatedDate: string;
    Status: string;
}

export interface GetOfferDetailResponseModel extends OfferDataModel{
    Id:string
}
