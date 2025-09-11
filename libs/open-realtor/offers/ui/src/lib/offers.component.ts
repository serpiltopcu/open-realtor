import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  Renderer2,
} from '@angular/core';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import {
  AddPdfDocumentRequestModel,
  DocumentTypeKeyModel,
  GetOfferDetailResponseModel,
  GetOfferListRequest,
  GetOfferListResponseModel,
  GetPdfDocumentResponseModel,
  OffersService,
} from '@open-realtor/offers/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { Dialog } from '@angular/cdk/dialog';
import { DashboardOfferDetailComponent } from './offer-detail/offer-detail.component';
import {
  DashboardCommonMethodService,
  DialogService,
  OfferCommonMethodService,
  OfferStatusEnumModel,
} from '@shared/common-methods';
import { filter, Subject, Subscription, takeUntil } from 'rxjs';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { OfferDocumentListComponent } from './offer-document-list/offer-document-list.component';

@Component({
  selector: 'app-offers',
  templateUrl: './offers.component.html',
  styles: [
    `
      .accordion-row td {
        background-color: var(--soft-blue);
      }

      .d-contents {
        display: contents;
      }
    `,
  ],
})
export class DashboardOffersComponent implements OnInit, OnDestroy {
  dropdownIndex: number | null = null;
  expandedItemId: string | null = null;
  clickListener!: (event: MouseEvent) => void;
  list!: GetOfferListResponseModel[];
  data?: GetOfferDetailResponseModel;
  sub = new Subscription();
  isLoading: boolean = false;
  sortDirection: { [key: string]: 'asc' | 'desc' } = {};
  draftStatusKey: string = OfferStatusEnumModel.Draft;
  destroy$ = new Subject<void>();

  constructor(
    private confirmService: ConfirmService,
    private offersService: OffersService,
    private alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    private dialogService: DialogService,
    private route: ActivatedRoute,
    private router: Router,
    public dialog: Dialog,
    public offerCommonMethodService: OfferCommonMethodService
  ) {}

  ngOnInit(): void {
    this.getList();
    this.clickListener = this.handleOutsideClick.bind(this);
    document.addEventListener('click', this.clickListener);
    this.sub = this.refreshService.refresh$.subscribe(() => {
      this.getList();
    });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.handleRoute());
  }

  handleRoute() {
    const offerId = this.route.snapshot.paramMap.get('offerId');
    if (!offerId) return;

    const isPdf = this.router.url.includes('/offers/pdf/');
    const isDetail = this.router.url.includes('/offers/detail/');
    if (isPdf) {
      this.getPdfForCoBuyer(offerId);
    } else if (isDetail) {
      this.getDetail(offerId);
    }
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.clickListener);
    this.sub.unsubscribe();
  }

  getDetail(id: string) {
    this.isLoading = true;
    this.offersService.getDetail({ Id: id }).subscribe((res) => {
      if (res.Success) {
        this.data = res.Result;

        this.dialog.open(DashboardOfferDetailComponent, {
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

  getPdfForCoBuyer(id: string) {
    this.isLoading = true;
    this.offersService
      .getPdfDocumentByOfferId({ OfferId: id })
      .subscribe((res) => {
        if (res.Success) {
          let pdfResponse = res.Result as GetPdfDocumentResponseModel;
          this.dialogService.openCoBuyerPdfForm(
            pdfResponse.File,
            (pdf: any) => {
              this.submitForCoBuyer(id, pdf);
            }
          );
        } else {
          this.alertService.open({
            message: res.ResultText,
            type: 'warning',
          });
        }
        this.isLoading = false;
      });
  }

  openPdfOnlyView(id: string) {
    this.dropdownIndex = null;
    this.isLoading = true;
    this.offersService
      .getPdfDocumentByOfferId({ OfferId: id })
      .subscribe((res) => {
        if (res.Success) {
          let pdfResponse = res.Result as GetPdfDocumentResponseModel;
          this.dialogService.openPdfOnlyView(pdfResponse.File);
        } else {
          this.alertService.open({
            message: res.ResultText,
            type: 'warning',
          });
        }
        this.isLoading = false;
      });
  }

  submitForCoBuyer(id: string, pdf: string) {
    this.isLoading = true;
    var model = {
      OfferId: id,
      File: pdf,
      TypeKey: DocumentTypeKeyModel.CoBuyerPdfDocument,
    } as AddPdfDocumentRequestModel;

    this.offersService.addCoBuyerPdfDocument(model).subscribe((res) => {
      this.isLoading = false;
      if (res.Success) {
        this.alertService.open({
          message: 'Offer updated successfully',
          type: 'success',
          isOpenDialog: true,
        });
      } else {
        this.alertService.open({ message: res.ResultText, type: 'warning' });
      }
    });
  }

  getDocumentList(id: string) {
    this.dropdownIndex = null;
    this.dialog.open(OfferDocumentListComponent, {
      width: '80%',
      disableClose: true,
      data: id,
    });
  }

  handleOutsideClick(event: MouseEvent): void {
    const dropdowns = document.querySelectorAll('.dropdown-container');
    let clickedInside = false;

    dropdowns.forEach((dropdown) => {
      if (dropdown.contains(event.target as Node)) {
        clickedInside = true;
      }
    });

    if (!clickedInside) {
      this.dropdownIndex = null;
    }
  }

  getList() {
    const request = {
      skip: 0,
      take: 10,
    } as GetOfferListRequest;

    this.offersService.getList(request).subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;

        if (this.list.length > 0 && this.list[0].List.length > 0) {
          this.expandedItemId = this.list[0].List[0].Id;
        } else {
          this.expandedItemId = null;
        }

        this.handleRoute();
      } else {
        this.list = [];
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    });
  }

  sortData(
    field:
      | 'CreatedDate'
      | 'PurchasePrice'
      | 'OfferValidityDate'
      | 'PropertyAddress'
  ) {
    const direction = this.sortDirection[field] === 'asc' ? 'desc' : 'asc';
    this.sortDirection = { [field]: direction };

    this.list.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (field === 'PropertyAddress') {
        aValue = a.PropertyAddress;
        bValue = b.PropertyAddress;
      } else {
        aValue = a.List[0]?.[field];
        bValue = b.List[0]?.[field];
      }

      if (!aValue) return 1;
      if (!bValue) return -1;

      if (field.includes('Date')) {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      const result =
        typeof aValue === 'number' || aValue instanceof Date
          ? aValue > bValue
            ? 1
            : -1
          : aValue.toString().localeCompare(bValue.toString());

      return direction === 'asc' ? result : -result;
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

          this.offersService.delete(data).subscribe((res: any) => {
            if (res.Success) {
              this.alertService.open({
                message: res.ResultText,
                type: 'success',
                isOpenDialog: true,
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

  toggleAccordion(id: string) {
    this.expandedItemId = this.expandedItemId === id ? null : id;
    document.querySelectorAll('.accordion-button').forEach((button) => {
      button.classList.add('collapsed');
    });

    let accordionButton = document.querySelector(
      '.accordion-button[id="' + id + '"]'
    );
    if (accordionButton) {
      if (this.expandedItemId === id) {
        accordionButton.classList.remove('collapsed');
      }
    }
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
