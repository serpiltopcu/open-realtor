export interface GetAdminOfferListRequest {
  UserId: number;
  Keyword: string;
  Take: number;
  Skip: number;
}
export interface UpdateOfferStatusRequest{
    Id:string;
    StatusKey:string;
    Reason:string;
}

export interface SendOfferMailRequest{
    OfferId:number;
    TypeKey:string;
}