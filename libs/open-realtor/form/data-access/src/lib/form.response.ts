import { OfferDataModel } from "./form.request";

export interface GetDraftDetailResponseModel extends OfferDataModel{
    Id:string;
     CurrentStep:number;
}