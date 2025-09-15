export interface AddDocumentRequestModel {
    File: string;
    ContentType?: string;
    FileName: string;
    TypeKey: string;
}

export interface UpdateDocumentNameRequestModel {
    DocumentId: string;
    FileName: string;
}


export interface GetDocumentListRequestModel {
    Type: string;
    Skip: number;
    Take: number;
}
