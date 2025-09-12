import {
  Component,
  HostBinding,
  HostListener,
  Inject,
  Input,
  OnInit,
} from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { loadingFor } from '@ngneat/loadoff';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import {
  DialogService,
  OfferCommonMethodService,
  OfferStatusEnumModel,
  StepNavigationService,
} from '@shared/common-methods';
import {
  AddPdfDocumentRequestModel,
  DocumentTypeKeyModel,
  GetOfferListResponseModel,
  GetPdfDocumentResponseModel,
  OffersService,
} from '@open-realtor/offers/data-access';
import { DashboardOfferDetailComponent } from '../offer-detail/offer-detail.component';
import { ConfirmService } from '@open-realtor/shared/services/confirm/src';

declare const google: any;

@Component({
  selector: 'app-mobile-offer-list',
  templateUrl: './mobile-offer-list.component.html',
  styles: [
    ` .accordion-body .border-bottom:last-of-type {
                                            border-bottom: 0 !important;
                                            margin-bottom: 0 !important;
                                            padding-bottom: 0 !important;
                                        }
      .stretched-link::after {
        position: relative !important;
      }
      .hint {
        background: #cfe2ff;
        padding: 4%;
        border-radius: 7px;
      }

      .offer-card {
        border-radius: 14px;
      }
      .accordion-button {
        border-radius: 10px !important;
      }
      .offer-card {
        cursor: pointer;
      }
    `,
  ],
})
export class DashboardMobileOfferListComponent {
  @Input() data: GetOfferListResponseModel[] =
    [] as GetOfferListResponseModel[];
  isOpenMap: { [key: string]: boolean } = {};
  isLoading: boolean = false;
  dropdownIndex: number | null = null;
  draftStatusKey: string = OfferStatusEnumModel.Draft;
  constructor(
    private offersService: OffersService,
    private dialogService: DialogService,
    private alertService: AlertService,
    private dialog: Dialog,
    private confirmService: ConfirmService
  ) {}
  togglePanel(id: string) {
    this.isOpenMap[id] = !this.isOpenMap[id];
  }

  isOpen(id: string): boolean {
    return !!this.isOpenMap[id];
  }

  accId(index: number): string {
    return `acc-${index}`;
  }
  panelId(index: number): string {
    return `acc-panel-${index}`;
  }

  toggleDropdown(id: number | undefined, ev: MouseEvent) {
    if (!id) return;
    ev.stopPropagation();
    this.dropdownIndex = this.dropdownIndex === id ? null : id;
  }

  onAction(cb: () => void) {
    try {
      cb();
    } finally {
      this.dropdownIndex = null;
    }
  }

  @HostListener('document:click')
  closeAll() {
    this.dropdownIndex = null;
  }

  getDetail(id: string) {
    this.isLoading = true;
    this.offersService.getDetail({ Id: id }).subscribe((res) => {
      if (res.Success) {
        const data = res.Result;

        this.dialog.open(DashboardOfferDetailComponent, {
          width: '95%',
          height: '95%',
          disableClose: true,
          data: data,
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
