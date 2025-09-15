import { Injectable } from "@angular/core";
import { CustomHttpResponse, CustomTotalCountHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { GetDocumentListInfoResponseModel } from "./document.response";
import { AddDocumentRequestModel, GetDocumentListRequestModel, UpdateDocumentNameRequestModel } from "./document.request";



@Injectable({ providedIn: 'root' })
export class DocumentApiService {
  constructor(
    private http: HttpService
  ) { }

  getList(model:GetDocumentListRequestModel): Observable<CustomTotalCountHttpResponse<GetDocumentListInfoResponseModel[]>> {
    return this.http.get('/api/Document/GetAllList', model);
  }

  delete(model: { Id: string }): Observable<CustomHttpResponse> {
    return this.http.post('/api/Document/Delete', model);
  }

  add(model: AddDocumentRequestModel): Observable<CustomHttpResponse<string>> {
    return this.http.post('/api/Document/Add', model);
  }

  updateDocumentName(model: UpdateDocumentNameRequestModel): Observable<CustomHttpResponse> {
    return this.http.post('/api/Document/UpdateDocumentName', model);
  }
}