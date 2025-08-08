import { Component, OnInit } from '@angular/core';
import { DashboardService, GetDashboardStatsResponseModel } from '@open-realtor/dashboard/data-access';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  data = {} as GetDashboardStatsResponseModel;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getDashboardStats().subscribe(res => {
      this.data = res.Result;
    });
  }
}
