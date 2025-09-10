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
import { DialogService } from '@shared/common-methods';
import {
  AdminOffersService,
  GetOfferListResponseModel,
  GetAdminOfferListRequest,
  SendOfferMailPageModel,
  GetOfferDetailResponseModel,
} from '@open-realtor/admin/offer-list/data-access';
import { UpdateOfferStatusComponent } from './update-status/update-offer-status.component';
import { SendOfferMailComponent } from './send-offer-mail/send-offer-mail.component';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs';
import { AdminOfferDocumentListComponent } from './offer-document-list/admin-offer-document-list.component';
import { user } from '@angular/fire/auth';
import { AdminOfferDetailComponent } from './offer-detail/admin-offer-detail.component';

@Component({
  selector: 'app-admin-offer-list',
  templateUrl: './admin-offer-list.component.html',
})
export class AdminOfferListComponent implements OnInit {
  list!: GetOfferListResponseModel[];
  data!: GetOfferDetailResponseModel;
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
    private adminOffersService: AdminOffersService,
    private alertService: AlertService,
    private dialogService: DialogService,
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

  getDetail(id: string) {
    this.isLoading = true;
    this.adminOffersService.getDetail({ Id: id }).subscribe((res) => {
      if (res.Success) {
        this.data = res.Result;

        this.dialog.open(AdminOfferDetailComponent, {
          width: '80%',
          height: '90%',
          disableClose: true,
          data: this.data,
          closeOnNavigation: true,
        });
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
      this.isLoading = false;
    });
  }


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

  openOfferDocuments(userId: number, offerId: number) {
    this.dialog.open(AdminOfferDocumentListComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        userId: userId,
        offerId: offerId,
      },
    });
  }

  openPdf(id: number) {
    this.isLoading = true;
    this.adminOffersService.getPdfData({ OfferId: id }).subscribe((res) => {
      if (res.Success) {
        let pdfResponse = res.Result;

        if (pdfResponse.File === null || pdfResponse.File === undefined) {
          this.alertService.open({
            message: 'PDF file not found',
            type: 'warning',
          });
        } else this.dialogService.openAdminPdfForm(pdfResponse.File);
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
      this.isLoading = false;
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
