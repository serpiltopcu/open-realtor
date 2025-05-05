export interface GetOfferListResponseModel extends OfferListInfoResponseModel {
    PropertyAddress: string;
    List: OfferListInfoResponseModel[];
}

export interface OfferListInfoResponseModel {
    Id:number;
    PurchasePrice: number;
    OfferValidityDate: string;
    CreatedDate: string;
    Status: string;
}