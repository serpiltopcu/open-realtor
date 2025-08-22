import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { DocumentApiService } from "./document.api.service";
import { GetDocumentListInfoResponseModel } from "./document.response";
import { AddDocumentRequestModel, UpdateDocumentNameRequestModel } from "./document.request";
@Injectable({ providedIn: 'any' })
export class DocumentService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private documentApiService: DocumentApiService
    ) { }

    getList(model:{type:string}): Observable<CustomHttpResponse<GetDocumentListInfoResponseModel[]>> {
        return this.documentApiService.getList(model)
            .pipe(takeUntil(this.destroy$));
    }

    delete(model: { Id: string }
    ): Observable<CustomHttpResponse> {
        return this.documentApiService.delete(model)
            .pipe(takeUntil(this.destroy$));
    }

    add(model: AddDocumentRequestModel
    ): Observable<CustomHttpResponse<string>> {
        return this.documentApiService.add(model)
            .pipe(takeUntil(this.destroy$));
    }

    updateDocumentName(model: UpdateDocumentNameRequestModel
    ): Observable<CustomHttpResponse> {
        return this.documentApiService.updateDocumentName(model)
            .pipe(takeUntil(this.destroy$));
    }
}