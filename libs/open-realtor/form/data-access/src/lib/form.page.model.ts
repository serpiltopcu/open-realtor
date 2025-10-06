import { OfferRequestModel } from './form.request';

export interface TooltipContent {
  text: string;
  link?: string;
  name: string;
}

export interface OfferDataForViewModel extends OfferRequestModel {
  IsFirstOffer: boolean;
  PdfName:string;
}

export interface DocumentItem {
  Id: string;
  File: string;
  ContentType: string;
  FileName: string;
  Date: string;
  Selected: boolean;
}

export enum DocumentTypeModel {
  PreApproval = 'PreApproval',
  Check = 'Check',
}
