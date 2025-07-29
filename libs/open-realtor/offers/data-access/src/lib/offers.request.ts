import { OfferRequestModel } from "@open-realtor/open-realtor/form/data-access/src";


export interface GetOfferListRequest {
    skip: number;
    take: number;
    search: string;
}

export interface UpdateOfferRequest extends OfferRequestModel {
    id: string
}

export interface AddPdfDocumentRequestModel {
    File: string;
    OfferId: string;
    TypeKey: string;
}