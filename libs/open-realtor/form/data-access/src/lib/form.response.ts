import { OfferDataModel } from "./form.request";

export interface GetDraftDetailResponseModel extends OfferDataModel {
    Id: string;
    CurrentStep: number;
}

export interface GetDocumentResponseModel {
    Id: string;
    FileName: string;
    Type: string;
    File:string;
    ContentType: string;
    Date: Date;
}

export interface CheckHasOfferPreparationResponse{
    HasPreparation: boolean;
    Drafts: DraftItem[];
}

export interface DraftItem{
     DraftId: string;
     Address:string;
     CreatedDate:string;
}