import { Component, HostListener, OnInit, Renderer2 } from '@angular/core';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AlertService } from '@open-realtor/shared/services/alert';
import { Dialog } from '@angular/cdk/dialog';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs';
import {
  AdminHomePreferenceService,
  GetAdminHomePreferenceListRequest,
  GetAdminHomePreferenceListResponseModel,
} from '@open-realtor/admin/home-preference-list/data-access';
@Component({
  selector: 'app-admin-home-preference-list',
  templateUrl: './admin-home-preference-list.component.html',
})
export class AdminHomePreferenceListComponent implements OnInit {
  list!: GetAdminHomePreferenceListResponseModel[];
  data!: GetAdminHomePreferenceListResponseModel;
  dropdownIndex: number | null = null;
  isLoading: boolean = false;
  keyword = new FormControl('');
  statusFilterValue: string = '';
  sortField: string = 'Id';
  sortDirection: 'asc' | 'desc' = 'asc';
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;

  constructor(
    private confirmService: ConfirmService,
    private adminHomePreferenceService: AdminHomePreferenceService,
    private alertService: AlertService,
    private renderer: Renderer2,
    public dialog: Dialog
  ) {}

  ngOnInit(): void {
    this.getList();
    this.keyword.valueChanges
      .pipe(
        debounceTime(300),
        map((v) => (v ?? '').trim()),
        distinctUntilChanged(),
        filter((v) => v.length === 0 || v.length >= 3)
      )
      .subscribe((v) => {
        this.currentPage = 1;
        this.getList(v.length >= 3 ? v : undefined);
      });
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.getList(this.keyword.value ?? '');
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.getList(this.keyword.value ?? '');
  }

  onSortChange(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.getList(this.keyword.value ?? '');
  }

  getList(search?: string) {
    const skip = (this.currentPage - 1) * this.pageSize;

    const model = {
      Keyword: this.keyword.value ?? '',
      Skip: skip,
      Take: this.pageSize,
      Sort: this.sortDirection,
      Type: this.sortField,
      StatusKey: this.statusFilterValue ?? '',
    } as GetAdminHomePreferenceListRequest;

    this.adminHomePreferenceService.getList(model).subscribe((res) => {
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

  delete(Id: number) {
    this.confirmService
      .confirm('Are you sure you want to remove this preference?')
      .subscribe((response) => {
        if (response) {
          const data = {
            Id: Id,
          };

          this.adminHomePreferenceService.delete(data).subscribe((res: any) => {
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
}
