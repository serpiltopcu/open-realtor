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

declare const google: any;

@Component({
  selector: 'app-mobile-offer-list',
  templateUrl: './mobile-offer-list.component.html',
  styles: [
    `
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
    `,
  ],
})
export class DashboardMobileOfferListComponent {
  @Input() data: GetOfferListResponseModel = {} as GetOfferListResponseModel;
  isOpenMap: { [key: string]: boolean } = {};
  isLoading: boolean = false;

  constructor(
    private offersService: OffersService,
    private dialogService: DialogService,
    public alertService: AlertService,
    public dialog: Dialog
  ) {}
  togglePanel(id: string) {
    this.isOpenMap[id] = !this.isOpenMap[id];
  }

  isOpen(id: string): boolean {
    return !!this.isOpenMap[id];
  }

  badgeClass(statusKey: string): string {
    // İstersen genişletebilirsin
    switch (statusKey) {
      case 'S':
        return 'bg-info text-dark'; // Submitted
      case 'RC':
        return 'bg-warning text-dark'; // Received
      case 'A':
        return 'bg-success'; // Accepted
      case 'R':
        return 'bg-danger'; // Rejected
      default:
        return 'bg-secondary';
    }
  }

  accId(index: number): string {
    return `acc-${index}`;
  }
  panelId(index: number): string {
    return `acc-panel-${index}`;
  }

  getDetail(id: string) {
    this.isLoading = true;
    this.offersService.getDetail({ Id: id }).subscribe((res) => {
      if (res.Success) {
        const data = res.Result;

        this.dialog.open(DashboardOfferDetailComponent, {
          width: '80%',
          height: '90%',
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

    this.offersService.addPdfDocument(model).subscribe((res) => {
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
}
