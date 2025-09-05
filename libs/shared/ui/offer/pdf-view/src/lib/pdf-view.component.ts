import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  numberAttribute,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  OfferDataForViewModel,
  OfferRequestModel,
} from '@open-realtor/form/data-access';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PDFDocument, PDFImage, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { formatCurrency } from '@angular/common';
import fontkit from '@pdf-lib/fontkit';
import { DialogService } from '@shared/common-methods';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Component({
  selector: 'app-pdf-view',
  template: `
    <div class="dialog-wrapper d-flex flex-column min-vh-100 position-relative">
      <!-- HEADER -->
      <header class="bg-dark text-white py-2">
        <div
          class="container-fluid d-flex align-items-center justify-content-between gap-2"
        >
          <button
            type="button"
            class="btn btn-light btn-sm d-inline-flex align-items-center gap-2"
            (click)="close()"
          >
            <i class="bi bi-arrow-left"></i>
            <span class="d-none d-sm-inline">Back to Form</span>
          </button>

          <span class="fw-semibold text-center flex-grow-1">Opentrue</span>

          <div class="d-flex flex-wrap align-items-center gap-2">
            <!-- Sign / Re-Sign -->
            <button
              type="button"
              class="btn btn-light btn-sm d-inline-flex align-items-center gap-2"
              (click)="openSignature()"
              *ngIf="!signatureBase64"
            >
              <i class="bi bi-pen"></i>
              <span class="d-none d-sm-inline">Click to Sign</span>
            </button>

            <button
              type="button"
              class="btn btn-light btn-sm d-inline-flex align-items-center gap-2"
              (click)="openSignature()"
              *ngIf="signatureBase64"
            >
              <i class="bi bi-pencil-square"></i>
              <span class="d-none d-sm-inline">Re-Sign</span>
            </button>

            <!-- Download -->
            <button
              type="button"
              class="btn btn-light btn-sm d-inline-flex align-items-center gap-2"
              (click)="download()"
            >
              <i class="bi bi-download"></i>
              <span class="d-none d-sm-inline">Download</span>
            </button>

            <!-- Submit -->
            <button
              type="button"
              class="btn btn-primary btn-sm"
              (click)="submit()"
            >
              Submit
            </button>
          </div>
        </div>
      </header>

      <!-- BODY -->
      <div class="flex-grow-1 bg-body-tertiary position-relative">
        <ng-container *ngIf="pdfUrl; else loading">
          <iframe
            [src]="pdfUrl"
            width="100%"
            height="100%"
            class="w-100 h-100 border-0"
          ></iframe>
        </ng-container>
        <ng-template #loading>
          <p class="text-center pt-5">Please wait, preparing your PDF...</p>
        </ng-template>

        <!-- Overlays (mobile-friendly) -->
        <div
          class="position-absolute bottom-0 start-50 translate-middle-x mb-3 d-flex gap-2"
        >
          <button
            type="button"
            class="btn btn-dark bg-opacity-75 btn-sm"
            *ngIf="!signatureBase64"
            (click)="openSignature()"
          >
            👉 Click to Sign
          </button>

          <button
            type="button"
            class="btn btn-dark bg-opacity-75 btn-sm"
            *ngIf="signatureBase64"
            (click)="openSignature()"
          >
            Re-Sign
          </button>

          <button
            type="button"
            class="btn btn-primary btn-sm"
            *ngIf="signatureBase64"
            (click)="submit()"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .bg-body-tertiary {
        height: calc(100vh - 50px);
      }
      :host {
        display: block;
      }
      .dialog-wrapper iframe {
        display: block;
      }
    `,
  ],
})
export class PdfViewComponent implements OnInit {
  @ViewChild('pdfContent', { static: false }) pdfContent: any;
  @Output() pdfBase64 = new EventEmitter<string>();

  pdfUrl?: SafeResourceUrl;
  blobUrl!: string;
  noData: string = 'N/A';
  owner: string = 'Owner(s) of Record';
  signatureBase64?: string;
  signDate?: string;
  pdfBase64Data?: string;
  constructor(
    @Inject(DIALOG_DATA) public data: OfferDataForViewModel,
    private http: HttpClient,
    private alertService: AlertService,
    private sanitizer: DomSanitizer,
    public dialogService: DialogService,
    public dialog: Dialog,
    public dialogRef: DialogRef
  ) {}

  async ngOnInit() {
    await this.initPdf();
  }

  async initPdf() {
    const filledPdf = await this.fillForm();
    const blob = new Blob([filledPdf], { type: 'application/pdf' });
    this.blobUrl = URL.createObjectURL(blob);
    
    const base = document.baseURI.replace(/\/$/, '');
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `${base}/assets/pdfjs/custom-viewer.html?file=${encodeURIComponent(
        this.blobUrl
      )}#zoom=page-width`
    );

    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      let ppdfBase64Data = reader.result as string;
      this.pdfBase64.emit(ppdfBase64Data);
      this.pdfBase64Data = ppdfBase64Data.split(',')[1];
    };
  }

  async fillForm(): Promise<Uint8Array> {
    const pdfBytes = await firstValueFrom(
      this.http.get('assets/forms/real-estate-purchase.pdf', {
        responseType: 'arraybuffer',
      })
    );
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);
    const fontBytes = await fetch('/assets/fonts/OpenSans-Regular.ttf').then(
      (res) => res.arrayBuffer()
    );

    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();
    const page1 = pages[0];
    const page2 = pages[1];

    page1.drawText(this.owner, { x: 120, y: 718, size: 9, font });
    page1.drawText(new Date().toLocaleDateString(), {
      x: 480,
      y: 715,
      size: 11,
      font,
    });
    page1.drawText(this.data.PropertyAddress, { x: 70, y: 700, size: 9, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page1.drawText(
        this.data.Buyer.FullName + ' & ' + this.data.CoBuyer?.FullName,
        { x: 425, y: 700, size: 9, font }
      );
    } else {
      page1.drawText(this.data.Buyer?.FullName ?? '', {
        x: 425,
        y: 700,
        size: 9,
        font,
      });
    }

    if (this.data.PayOptionTypeKey === 'Cash') {
      page1.drawText('X', {
        x: 370,
        y: 555,
        size: 13,
        font,
        color: rgb(0, 0, 0),
      });
    } else {
      page1.drawText('X', {
        x: 370,
        y: 570,
        size: 13,
        font,
        color: rgb(0, 0, 0),
      });
    }

    page1.drawText('(represent ourself)', { x: 425, y: 690, size: 9, font });
    page1.drawText(this.data.PropertyAddress, {
      x: 230,
      y: 667,
      size: 9,
      font,
    });
    page1.drawText(
      formatCurrency(this.data.PurchasePrice, 'en-US', '', 'USD', '1.0-0'),
      { x: 108, y: 571, size: 9, font }
    );
    page1.drawText(
      formatCurrency(this.data.InitialDeposit, 'en-US', '', 'USD', '1.0-0'),
      { x: 52, y: 556, size: 9, font }
    );
    page1.drawText(
      formatCurrency(this.data.AdditionalDeposit, 'en-US', '', 'USD', '1.0-0'),
      { x: 52, y: 540, size: 9, font }
    );
    page1.drawText(
      formatCurrency(this.data.PurchasePrice, 'en-US', '', 'USD', '1.0-0'),
      { x: 52, y: 478, size: 9, font }
    );
    page1.drawText(
      formatCurrency(
        this.calculateToBePaidAmount(),
        'en-US',
        '',
        'USD',
        '1.0-0'
      ),
      { x: 52, y: 523, size: 9, font }
    );

    page1.drawText(this.data.OfferValidityTime, {
      x: 135,
      y: 468,
      size: 9,
      font,
    });
    page1.drawText(
      new Date(this.data.OfferValidityDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
      }),
      { x: 300, y: 467, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.OfferValidityDate).getFullYear().toString().slice(2),
      { x: 405, y: 468, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.PSSignDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
      }),
      { x: 280, y: 435, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.PSSignDate).getFullYear().toString().slice(2),
      { x: 385, y: 435, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.ClosingDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
      }),
      { x: 472, y: 403, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.ClosingDate).getFullYear().toString().slice(2),
      { x: 550, y: 403, size: 9, font }
    );

    page1.drawText('Listing Brokerage', { x: 150, y: 371, size: 9, font });

    if (
      this.data.EscalationClause != null &&
      this.data.EscalationClause.IsSelect
    ) {
      page1.drawText(
        'Buyer agrees to pay ' +
          formatCurrency(
            this.data.EscalationClause.IncrementAmount,
            'en-US',
            '$',
            'USD',
            '1.0-0'
          ) +
          ' more than any bona fide competing offer, not to exceed ' +
          formatCurrency(
            this.data.EscalationClause.MaximumOfferPrice,
            'en-US',
            '$',
            'USD',
            '1.0-0'
          ) +
          '. Seller must provide a copy of the competing offer. If no competing offer exists, the',
        { x: 33, y: 293, size: 7, font }
      );
      page1.drawText(
        ' purchase price remains ' +
          formatCurrency(
            this.data.PurchasePrice,
            'en-US',
            '$',
            'USD',
            '1.0-0'
          ) +
          '.',
        { x: 33, y: 278, size: 7, font }
      );
    }

    const addImage = async (
      imageUrl: string,
      x: number,
      y: number,
      pdfPage: PDFPage
    ) => {
      if (imageUrl) {
        pdfPage.drawImage(await this.embedPhoto(imageUrl, pdfDoc), {
          x,
          y,
          width: 90,
          height: 30,
        });
      }
    };

    page1.drawText(this.data.Buyer!.FullName, { x: 50, y: 235, size: 7, font });
    page1.drawText(this.data.Buyer!.Address, { x: 20, y: 223, size: 9, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page1.drawText(this.data.CoBuyer!.FullName, {
        x: 340,
        y: 235,
        size: 7,
        font,
      });
      page1.drawText(
        this.data.CoBuyer?.IsSameAddressWithBuyer
          ? this.data.Buyer.Address.substring(0, 38)
          : this.data.CoBuyer!.Address.substring(0, 38),
        {
          x: 310,
          y: 223,
          size: 9,
          font,
        }
      );
      page1.drawText('&  ', { x: 525, y: 222, size: 9, font });
      page1.drawText(this.formatPhoneNumber(this.data.CoBuyer!.PhoneNumber), {
        x: 534,
        y: 222,
        size: 9,
        font,
      });
    }

    page1.drawText(this.formatPhoneNumber(this.data.Buyer!.PhoneNumber), {
      x: 465,
      y: 222,
      size: 9,
      font,
    });

    const checkBox = (x: number, y: number) => {
      page2.drawText('X', { x, y, size: 13, font, color: rgb(0, 0, 0) });
    };

    if (this.signatureBase64) {
      page1.drawText('Signed at:', {
        x: 217,
        y: 253,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page1.drawText(this.signDate ?? '', {
        x: 217,
        y: 245,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await addImage(this.signatureBase64 ?? '', 80, 235, page1);

      page2.drawText('Signed at:', {
        x: 210,
        y: 170,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page2.drawText(this.signDate ?? new Date().toLocaleString(), {
        x: 210,
        y: 160,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await addImage(this.signatureBase64 ?? '', 120, 150, page2);
    } else {
      page1.drawText('Signature required', {
        x: 80,
        y: 248,
        size: 7,
        font,
        color: rgb(0, 0, 0),
      });

      page2.drawText('Signature required', {
        x: 140,
        y: 165,
        size: 7,
        font,
        color: rgb(0, 0, 0),
      });
    }

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page2.drawText(this.data.CoBuyer?.FullName ?? '', {
        x: 342,
        y: 125,
        size: 9,
        font,
      });
    }

    page2.drawText(this.data.Buyer?.FullName ?? '', {
      x: 55,
      y: 125,
      size: 9,
      font,
    });

    //Mortgage
    var mortgage = this.data.ContingencyData?.Mortgage;
    if (mortgage?.IsSelect) {
      checkBox(5, 650);

      page2.drawText(this.calculateMortgageAmount(), {
        x: 103,
        y: 627,
        size: 9,
        font,
      });
      page2.drawText(new Date(mortgage.FromDate).toLocaleDateString('en-US'), {
        x: 320,
        y: 615,
        size: 9,
        font,
      });
      page2.drawText(new Date(mortgage.ToDate).toLocaleDateString('en-US'), {
        x: 295,
        y: 555,
        size: 9,
        font,
      });
    } else {
      page2.drawText(this.noData, { x: 150, y: 627, size: 9, font });
      page2.drawText(this.noData, { x: 320, y: 615, size: 9, font });
      page2.drawText(this.noData, { x: 295, y: 555, size: 9, font });
    }

    //inspection
    var inspection = this.data.ContingencyData?.Inspection;
    if (inspection?.IsSelect) {
      checkBox(5, 538);
      page2.drawText(
        new Date(inspection.FromDate).toLocaleDateString('en-US'),
        { x: 370, y: 527, size: 9, font }
      );
      page2.drawText(new Date(inspection.ToDate).toLocaleDateString('en-US'), {
        x: 90,
        y: 466,
        size: 9,
        font,
      });

      if (inspection.IsDefectAllowance)
        page2.drawText(
          formatCurrency(
            inspection.DefectAllowance,
            'en-US',
            '',
            'USD',
            '1.0-0'
          ),
          {
            x: 260,
            y: 490,
            size: 9,
            font,
          }
        );
      else page2.drawText(this.noData, { x: 260, y: 490, size: 9, font });
    } else {
      page2.drawText(this.noData, { x: 370, y: 527, size: 9, font });
      page2.drawText(this.noData, { x: 90, y: 466, size: 9, font });
      page2.drawText(this.noData, { x: 260, y: 490, size: 9, font });
    }

    //radon
    var radon = this.data.ContingencyData?.Radon;
    if (radon?.IsSelect) {
      checkBox(5, 452);
      page2.drawText(new Date(radon.FromDate).toLocaleDateString('en-US'), {
        x: 100,
        y: 393,
        size: 9,
        font,
      });
    } else {
      page2.drawText(this.noData, { x: 100, y: 393, size: 9, font });
    }

    //pest
    var pest = this.data.ContingencyData?.Pest;
    if (pest?.IsSelect) {
      checkBox(5, 378);
      page2.drawText(new Date(pest.FromDate).toLocaleDateString('en-US'), {
        x: 350,
        y: 368,
        size: 9,
        font,
      });
      page2.drawText(new Date(pest.ToDate).toLocaleDateString('en-US'), {
        x: 100,
        y: 318,
        size: 9,
        font,
      });
    } else {
      page2.drawText(this.noData, { x: 350, y: 368, size: 9, font });
      page2.drawText(this.noData, { x: 100, y: 318, size: 9, font });
    }

    //leadPaint
    var leadPaint = this.data.ContingencyData?.LeadPaint;
    if (leadPaint?.IsSelect) {
      checkBox(5, 303);
    }

    return await pdfDoc.save();
  }

  async embedPhoto(url: string, pdfDoc: PDFDocument): Promise<PDFImage> {
    if (url) {
      const signatureImageBytes = await fetch(url).then((res) =>
        res.arrayBuffer()
      );
      return await pdfDoc.embedPng(signatureImageBytes);
    }
    return pdfDoc.embedPng('');
  }

  calculateToBePaidAmount(): number {
    const purchasePrice = this.data.PurchasePrice || 0;
    const initialDeposit = this.data.InitialDeposit || 0;
    const additionalDeposit = Number(this.data.AdditionalDeposit) || 0;
    return purchasePrice - initialDeposit - additionalDeposit;
  }

  calculateDepositAmount(): number {
    const purchasePrice = this.data.PurchasePrice || 0;
    return purchasePrice - (purchasePrice * this.data.DownPayment) / 100;
  }

  calculateMortgageAmount(): string {
    const purchasePrice = this.data.PurchasePrice || 0;
    const downPayment = this.data.DownPayment || 0;
    return formatCurrency(
      (purchasePrice * (100 - downPayment)) / 100,
      'en-US',
      '',
      'USD',
      '1.0-0'
    );
  }

  download() {
    const link = document.createElement('a');
    link.href = this.blobUrl;
    link.download = 'opentrue-real-estate.pdf';
    link.click();
  }

  formatPhoneNumber(raw: string): string {
    const digits = raw.replace(/\D/g, '');

    if (digits.length !== 10) return raw;

    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  close() {
    this.dialogRef.close('');
  }

  submit(): void {
    if (!this.signatureBase64) {
      this.alertService.open({
        message: 'You are required to sign this document before proceeding.',
        type: 'warning',
      });
    } else {
      this.dialogRef.close(this.pdfBase64Data);
    }
  }

  async openSignature() {
    this.dialogService.openSignature(async (res) => {
      if (!res) return;

      this.signatureBase64 = res;
      this.signDate = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      await this.initPdf();
    });
  }
}
