import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { GetTaskTimelineResponseModel } from "./task-timeline.response";

@Injectable({ providedIn: 'root' })
export class TaskTimelineApiService {
    constructor(
        private http: HttpService
    ) {}

   getList(): Observable<CustomHttpResponse<GetTaskTimelineResponseModel[]>> {
    return this.http.get('/api/HomePreference/GetList');
  }
}