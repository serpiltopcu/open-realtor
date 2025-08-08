import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  Renderer2,
} from '@angular/core';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AlertService } from '@open-realtor/shared/services/alert';
import { Dialog } from '@angular/cdk/dialog';
import {
  DashboardCommonMethodService,
  DialogService,
  OfferCommonMethodService,
} from '@shared/common-methods';
import {
  AdminOffersService,
  GetOfferListResponseModel,
  GetAdminOfferListRequest,
  SendOfferMailPageModel,
} from '@open-realtor/admin/offer-list/data-access';
import { ActivatedRoute } from '@angular/router';
import { UpdateOfferStatusComponent } from './update-status/update-offer-status.component';
import { SendOfferMailComponent } from './send-offer-mail/send-offer-mail.component';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs';

@Component({
  selector: 'app-admin-offer-list',
  templateUrl: './admin-offer-list.component.html',
})
export class AdminOfferListComponent implements OnInit {
  list!: GetOfferListResponseModel[];
  data!: GetOfferListResponseModel;
  dropdownIndex: number | null = null;
  isLoading: boolean = false;
  keyword = new FormControl('');
  statusFilterValue: string ='';
  sortField: string = 'Id';
  sortDirection: 'asc' | 'desc' = 'asc';
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;

  constructor(
    private confirmService: ConfirmService,
    private adminOffersService: AdminOffersService,
    private alertService: AlertService,
    private renderer: Renderer2,
    private refreshService: DashboardCommonMethodService,
    private dialogService: DialogService,
    private route: ActivatedRoute,
    public dialog: Dialog
  ) {}

  ngOnInit(): void {
    this.getList();
    this.keyword.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter((value): value is string => !!value && value.length >= 3)
      )
      .subscribe((value) => {
        this.currentPage = 1;
        this.getList(value);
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
    } as GetAdminOfferListRequest;

    this.adminOffersService.getOfferList(model).subscribe((res) => {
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

  sortData(type: string, sort: string) {}

  removeOffer(Id: string) {
    this.confirmService
      .confirm('Are you sure you want to remove this offer?')
      .subscribe((response) => {
        if (response) {
          const data = {
            Id: Id,
          };

          this.adminOffersService.delete(data).subscribe((res: any) => {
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

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.action-dots')) {
      this.dropdownIndex = null;
    }
  }

  openUpdateStatus(Id: number, statusKey: string, hasCoBuyer: boolean) {
    var dialogRef = this.dialog.open(UpdateOfferStatusComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        Id: Id,
        StatusKey: statusKey,
        HasCoBuyer: hasCoBuyer,
      },
    });

    dialogRef.closed.subscribe((result) => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }

  openSendMail(Id: number, hasCoBuyer: boolean) {
    var dialogRef = this.dialog.open(SendOfferMailComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        Id: Id,
        HasCoBuyer: hasCoBuyer,
      } as SendOfferMailPageModel,
    });

    dialogRef.closed.subscribe((result) => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }
}
