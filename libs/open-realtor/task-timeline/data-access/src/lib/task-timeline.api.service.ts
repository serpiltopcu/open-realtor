import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { GetTaskTimelineResponseModel } from "./task-timeline.response";
import { UpdateStatusRequestModel } from "./task-timeline.request";

@Injectable({ providedIn: 'root' })
export class TaskTimelineApiService {
    constructor(
        private http: HttpService
    ) {}

   getList(): Observable<CustomHttpResponse<GetTaskTimelineResponseModel[]>> {
    return this.http.get('/api/Task/GetList');
  }

  updateStatus(model:UpdateStatusRequestModel):Observable<CustomHttpResponse> {
    return this.http.post('/api/Task/UpdateStatus', model);
  }
}