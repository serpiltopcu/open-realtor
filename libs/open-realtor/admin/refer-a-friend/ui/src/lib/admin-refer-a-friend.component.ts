import { Component, OnInit } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { AlertService } from '@open-realtor/shared/services/alert';
import {
  AdminReferAFriendService,
  ReferAFriendResponseModel,
} from '@open-realtor/admin/refer-a-friend/data-access';

@Component({
  selector: 'app-admin-refer-a-friend',
  templateUrl: './admin-refer-a-friend.component.html',
})
export class AdminReferAFriendComponent implements OnInit {
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  list!: ReferAFriendResponseModel[];
  statusFilterValue: string = 'all';

  constructor(
    private service: AdminReferAFriendService,
    private alertService: AlertService,
    private dialog: Dialog
  ) {}

  ngOnInit() {
    this.getList();
  }

  getList() {
    this.service.getReferAFriendList().subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;
      } else {
        this.list = [];
        this.alertService.open({ message: res.ResultText, type: 'warning' });
      }
    });
  }
}
