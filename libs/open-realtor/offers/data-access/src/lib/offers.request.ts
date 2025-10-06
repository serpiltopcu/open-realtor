import { OfferRequestModel } from "@open-realtor/form/data-access";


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

export interface UploadOfferDocumentRequestModel {
    File: File;
    OfferId: string;
    TypeKey: string;
}