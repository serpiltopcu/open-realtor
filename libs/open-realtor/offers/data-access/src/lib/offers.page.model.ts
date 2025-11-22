export enum DocumentTypeKeyModel{
    CoBuyerPdfDocument = "CoPdf",
    BuyerPdfDocument = "BuPdf",
    MADocument = "MADocument"
}


export type FileWithType = {
  Type: string;
  FileData: File; 
};
