import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AlertService } from '@open-realtor/shared/services/alert';
import { GetHomePreferenceDetailResponseModel, GetHomePreferenceListRequest, GetHomePreferenceListResponseModel, HomePreferenceService } from '@open-realtor/home-preferences/data-access';
import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { DashboardHomePreferenceDetailComponent } from './detail/home-preference-detail.component';

@Component({
  selector: 'app-home-preferences',
  templateUrl: './home-preferences.component.html',
})
export class DashboardHomePreferencesComponent implements OnInit {
  list: GetHomePreferenceListResponseModel[] = [];
  dropdownIndex: number | null = null;
  short = [
    { value: '1', label: 'Price Low' }, { value: '2', label: 'Price High' }
  ];


  constructor(
    private confirmService: ConfirmService,
    private homePreferenceService: HomePreferenceService,
    private alertService: AlertService,
    public dialog: Dialog
  ) { }

  ngOnInit(): void {
    this.getList();

  }

  getList() {
    const request = {
      skip: 0,
      take: 10,
    } as GetHomePreferenceListRequest;

    this.homePreferenceService.getList(request).subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    }
    );
  }

  getDetail(data: GetHomePreferenceDetailResponseModel) {
    this.dialog.open(DashboardHomePreferenceDetailComponent, {
      width: '80%',
      disableClose: false,
      data: data,
    });
  }

  delete(Id: string) {
    this.confirmService
      .confirm("Are you sure you want to remove this preference?")
      .subscribe((response) => {
        if (response) {
          const data = {
            Id: Id,
          };

          this.homePreferenceService
            .delete(data)
            .subscribe((res: any) => {
              if (res.Success) {
                this.alertService.open({
                  message: res.ResultText,
                  type: 'success',
                });
                this.getList();
              } else {
                this.alertService.open({
                  message: res.ResultText,
                  type: 'danger',
                });
              }
            });
        }
      });
  }

  toggleDropdown(index: number): void {

    if (this.dropdownIndex === index) {
      this.dropdownIndex = null;
    } else {

      this.dropdownIndex = index;
    }
  }
}
