import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { DashboardApiService } from "./dashboard.api.service";
import { GetDashboardStatsResponseModel } from "./dashboard.response";
import { GetDashboardStatsRequest } from "./dashboard.request";

@Injectable()
export class DashboardService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private dashboardApiService: DashboardApiService
    ) { }

    getDashboardStats(model:GetDashboardStatsRequest): Observable<CustomHttpResponse<GetDashboardStatsResponseModel>> {
       return this.dashboardApiService.getDashboardStats(model)
       .pipe(takeUntil(this.destroy$));
    }
}