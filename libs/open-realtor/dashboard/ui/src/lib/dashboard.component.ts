import { Component, OnInit } from '@angular/core';
import {
  DashboardService,
  GetDashboardStatsResponseModel,
  GetDashboardStatsRequest,
} from '@open-realtor/dashboard/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styles: [
    `
      .icon .fa {
        color: white;
        width: 65px;
        text-align: center;
      }
      .dash-card-one:before {
        background: none !important;
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  data = {} as GetDashboardStatsResponseModel;
  startDate: Date | null = null;
  endDate: Date | null = null;
  loading = false;

  constructor(
    private dashboardService: DashboardService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.setDefaultDatesLast30Days();
    this.loadDashboard();
  }

  setDefaultDatesLast30Days() {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 60);
    this.startDate = start;
    this.endDate = end;
  }

  loadDashboard() {
    this.loading = true;

    const startIso = this.toIsoDate(this.startDate);
    const endIso = this.toIsoDateEndOfDay(this.endDate);

    const model: GetDashboardStatsRequest = {
      StartDate: startIso,
      EndDate: endIso,
    };

    this.dashboardService.getDashboardStats(model).subscribe((res) => {
      if (res.Success) this.data = res.Result;
      else
        this.alertService.open({
          message: res.ResultText,
          type: 'danger',
        });
    });
  }

  private toIsoDate(d: Date | null): string | null {
    if (!d) return null;
    // YYYY-MM-DDT00:00:00Z (sunucu TZ stratejine göre ayarla)
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy.toISOString();
  }

  private toIsoDateEndOfDay(d: Date | null): string | null {
    if (!d) return null;
    const copy = new Date(d);
    copy.setHours(23, 59, 59, 999);
    return copy.toISOString();
  }
}
