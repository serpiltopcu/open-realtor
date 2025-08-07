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
} from '@open-realtor/admin/offer-list/data-access';
import { ActivatedRoute } from '@angular/router';
import { UpdateOfferStatusComponent } from './update-status/update-offer-status.component';
import { SendOfferMailComponent } from './send-offer-mail/send-offer-mail.component';

@Component({
  selector: 'app-admin-offer-list',
  templateUrl: './admin-offer-list.component.html',
})
export class AdminOfferListComponent implements OnInit {
  list!: GetOfferListResponseModel[];
  data!: GetOfferListResponseModel;
  sortDirection: { [key: string]: 'asc' | 'desc' } = {};
  dropdownIndex: number | null = null;
  isLoading: boolean = false;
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
  }

  getList() {
    const model = {} as GetAdminOfferListRequest;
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

  openUpdateStatus(Id: number, statusKey: string) {
    var dialogRef = this.dialog.open(UpdateOfferStatusComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        Id: Id,
        StatusKey: statusKey,
      },
    });

    dialogRef.closed.subscribe((result) => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }

  openSendMail(Id: number) {
    var dialogRef = this.dialog.open(SendOfferMailComponent, {
      width: '1000px',
      disableClose: false,
      data: Id,
    });

    dialogRef.closed.subscribe((result) => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }
}
