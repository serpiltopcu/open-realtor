import { Component, OnInit } from '@angular/core';
import {
  DashboardService,
  GetDashboardStatsResponseModel,
} from '@open-realtor/dashboard/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  data = {} as GetDashboardStatsResponseModel;

  constructor(
    private dashboardService: DashboardService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.dashboardService.getDashboardStats().subscribe((res) => {
      if (res.Success) this.data = res.Result;
      else
        this.alertService.open({
          message: res.ResultText,
          type: 'danger',
        });
    });
  }
}
