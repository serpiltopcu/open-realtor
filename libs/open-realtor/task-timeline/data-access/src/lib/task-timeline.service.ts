import { Observable, Subject, takeUntil } from "rxjs";
import { TaskTimelineApiService } from "./task-timeline.api.service";
import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client/src";
import { UpdateStatusRequestModel } from "./task-timeline.request";

@Injectable({ providedIn: 'any' })
export class TaskTimelineService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private taskTimelineApiService: TaskTimelineApiService
    ) { }

      getList(): Observable<CustomHttpResponse> {
        return this.taskTimelineApiService.getList()
            .pipe(takeUntil(this.destroy$));
    }

      updateStatus(model:UpdateStatusRequestModel): Observable<CustomHttpResponse> {
        return this.taskTimelineApiService.updateStatus(model)
            .pipe(takeUntil(this.destroy$));
    }
}