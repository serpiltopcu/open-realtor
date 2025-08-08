import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { DashboardApiService } from "./dashboard.api.service";
import { GetDashboardStatsResponseModel } from "./dashboard.response";

@Injectable()
export class DashboardService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private dashboardApiService: DashboardApiService
    ) { }

    getDashboardStats(): Observable<CustomHttpResponse<GetDashboardStatsResponseModel>> {
       return this.dashboardApiService.getDashboardStats()
       .pipe(takeUntil(this.destroy$));
    }
}