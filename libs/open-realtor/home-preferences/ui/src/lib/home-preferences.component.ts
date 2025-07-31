import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { AlertService } from '@open-realtor/shared/services/alert';
import { GetHomePreferenceDetailResponseModel, GetHomePreferenceListRequest, GetHomePreferenceListResponseModel, HomePreferenceService } from '@open-realtor/home-preferences/data-access';
import { Dialog } from '@angular/cdk/dialog';
import { DashboardHomePreferenceDetailComponent } from './detail/home-preference-detail.component';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home-preferences',
  templateUrl: './home-preferences.component.html',
})
export class DashboardHomePreferencesComponent implements OnInit, OnDestroy {
  list!: GetHomePreferenceListResponseModel[];
  dropdownIndex: number | null = null;
  short = [
    { value: '1', label: 'Price Low' }, { value: '2', label: 'Price High' }
  ];
  sub = new Subscription();

  constructor(
    private homePreferenceService: HomePreferenceService,
    private alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    public dialog: Dialog
  ) { }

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
