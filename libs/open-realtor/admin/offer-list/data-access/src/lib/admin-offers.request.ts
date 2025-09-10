import { OfferRequestModel } from "@open-realtor/form/data-access";

export interface GetAdminOfferListRequest {
  Keyword: string;
  Take: number;
  Skip: number;
  StatusKey: string;
  Sort: string;
  Type: string;
}

export interface UpdateOfferRequest extends OfferRequestModel {
    id: string
}

export interface UpdateOfferStatusRequest {
  Id: string;
  StatusKey: string;
  Reason: string;
}

export interface SendOfferMailRequest {
  OfferId: number;
  TypeKey: string;
}

export interface SendOfferMailPageModel {
  Id: number;
  HasCoBuyer: boolean;
}
