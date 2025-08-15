import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { AlertService } from '@open-realtor/shared/services/alert';
import {
  GetHomePreferenceListRequest,
  GetHomePreferenceListResponseModel,
  HomePreferenceService,
} from '@open-realtor/home-preferences/data-access';
import { Dialog } from '@angular/cdk/dialog';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';
import { DashboardUpdateHomePreferenceComponent } from './update/update-home-preference.component';

@Component({
  selector: 'app-home-preferences',
  templateUrl: './home-preferences.component.html',
})
export class DashboardHomePreferencesComponent implements OnInit, OnDestroy {
  list!: GetHomePreferenceListResponseModel[];
  dropdownIndex: number | null = null;
  sortDirection: { [key: string]: 'asc' | 'desc' } = {};

  sub = new Subscription();

  constructor(
    private homePreferenceService: HomePreferenceService,
    private alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    public dialog: Dialog
  ) {}

  ngOnInit() {
    this.getList();
    this.sub = this.refreshService.refresh$.subscribe(() => {
      this.getList();
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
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
        this.list = [];
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    });
  }

  sortData(field: 'CreatedDate') {
    const direction = this.sortDirection[field] === 'asc' ? 'desc' : 'asc';
    this.sortDirection = { [field]: direction };

    this.list.sort((a, b) => {
      let aValue: any = a[field];
      let bValue: any = b[field];

      if (field === 'CreatedDate') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      const result =
        typeof aValue === 'number' || aValue instanceof Date
          ? aValue > bValue
            ? 1
            : -1
          : aValue?.toString().localeCompare(bValue?.toString());

      return direction === 'asc' ? result : -result;
    });
  }

  getDetail(id: string) {
    this.homePreferenceService.getDetail({ Id: id }).subscribe((res) => {
      if (res.Success) {
        this.dialog.open(DashboardUpdateHomePreferenceComponent, {
          width: '80%',
          disableClose: false,
          data: res.Result,
        });
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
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

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.action-dots')) {
      this.dropdownIndex = null;
    }
  }
}
