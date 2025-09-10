import { Component, OnInit } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { AlertService } from '@open-realtor/shared/services/alert';
import {
  AdminFeedbackService,
  GetFeedbackResponseModel,
} from '@open-realtor/admin/feedback/data-access';

@Component({
  selector: 'app-admin-feedback',
  templateUrl: './admin-feedback.component.html',
})
export class AdminFeedbackComponent implements OnInit {
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  list!: GetFeedbackResponseModel[];
  statusFilterValue: string = 'all';

  constructor(
    private service: AdminFeedbackService,
    private alertService: AlertService,
    private dialog: Dialog
  ) {}

  ngOnInit() {
    this.getList();
  }

  getList() {
    this.service.getFeedbackList().subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;
      } else {
        this.list = [];
        this.alertService.open({ message: res.ResultText, type: 'warning' });
      }
    });
  }
}
