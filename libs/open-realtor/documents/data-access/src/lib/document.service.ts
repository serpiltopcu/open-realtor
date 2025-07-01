import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { DocumentApiService } from "./document.api.service";
import { GetDocumentListInfoResponseModel } from "./document.response";

@Injectable()
export class DocumentService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private documentApiService: DocumentApiService
    ) { }

    getList(): Observable<CustomHttpResponse<GetDocumentListInfoResponseModel[]>> {
        return this.documentApiService.getList()
            .pipe(takeUntil(this.destroy$));
    }

    delete(model: { Id: string }
    ): Observable<CustomHttpResponse> {
        return this.documentApiService.delete(model)
            .pipe(takeUntil(this.destroy$));
    }
}