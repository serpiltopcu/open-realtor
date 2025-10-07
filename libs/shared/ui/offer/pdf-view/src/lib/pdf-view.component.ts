import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { formatCurrency } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Component,
  EventEmitter,
  Inject,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { OfferDataForViewModel } from '@open-realtor/form/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import fontkit from '@pdf-lib/fontkit';
import { DialogService } from '@shared/common-methods';
import { PDFDocument, PDFFont, PDFImage, PDFPage, rgb } from 'pdf-lib';
import { firstValueFrom } from 'rxjs';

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
  noData = 'N/A';
  owner = 'Owner(s) of Record';
  signatureBase64?: string;
  signDate?: string;
  pdfBase64Data?: string;
  private pendingFiles: File[] = [];
  private totalPages = 0;
  offerPdfPath = 'assets/forms/real-estate-purchase.pdf';
  buyerAggrementPdfPath = 'assets/forms/buyer-aggrement.pdf';
  licenseConsumerPdfPath = 'assets/forms/ma-real-estate-license-consumer.pdf';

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
    const mergedPdfBytes = await this.mergePDFs();

    const filledPdf = await this.fillForms(mergedPdfBytes);
    const blob = new Blob([filledPdf], { type: 'application/pdf' });
    this.blobUrl = URL.createObjectURL(blob);

    const base = document.baseURI.replace(/\/$/, '');
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `${base}/assets/pdfjs/custom-viewer.html?file=${encodeURIComponent(
        this.blobUrl
      )}#zoom=page-width`
    );

     await this.preparePartsForSubmit(filledPdf);
  }

  private async preparePartsForSubmit(bytes: Uint8Array | ArrayBuffer) {
    const src = await PDFDocument.load(bytes);
    this.totalPages = src.getPageCount();

    if (this.totalPages <= 3) {
      const file = new File([new Blob([bytes], { type: 'application/pdf' })], this.data.PdfName+'.pdf', { type: 'application/pdf' });
      this.pendingFiles = [file];
      return;
    }

    const idx1 = [0, 1, 2, 3,5];
    const idx2 = Array.from({ length: this.totalPages - 5 }, (_, i) => i + 5);

    const p1 = await PDFDocument.create();
    (await p1.copyPages(src, idx1)).forEach(pg => p1.addPage(pg));
    const p1Bytes = await p1.save({ updateFieldAppearances: false });

    const p2 = await PDFDocument.create();
    (await p2.copyPages(src, idx2)).forEach(pg => p2.addPage(pg));
    const p2Bytes = await p2.save({ updateFieldAppearances: false });

    const f1 = new File([new Blob([p1Bytes], { type: 'application/pdf' })], this.data.PdfName+'ma-document.pdf', { type: 'application/pdf' });
    const f2 = new File([new Blob([p2Bytes], { type: 'application/pdf' })], this.data.PdfName+'.pdf', { type: 'application/pdf' });
    this.pendingFiles = [f1, f2];
  }

  async mergePDFs() {
    const mergedPdf = await PDFDocument.create();

    if (this.data.IsFirstOffer) {
      const pdf1 = await PDFDocument.load(
        await this.getPdfBytes(this.licenseConsumerPdfPath)
      );
      const pdf2 = await PDFDocument.load(
        await this.getPdfBytes(this.buyerAggrementPdfPath)
      );
      const pdf1Pages = await mergedPdf.copyPages(pdf1, pdf1.getPageIndices());
      pdf1Pages.forEach((page) => mergedPdf.addPage(page));

      const pdf2Pages = await mergedPdf.copyPages(pdf2, pdf2.getPageIndices());
      pdf2Pages.forEach((page) => mergedPdf.addPage(page));
    }
    const pdf3 = await PDFDocument.load(
      await this.getPdfBytes(this.offerPdfPath)
    );

    const pdf3Pages = await mergedPdf.copyPages(pdf3, pdf3.getPageIndices());
    pdf3Pages.forEach((page) => mergedPdf.addPage(page));

    const mergedPdfBytes = await mergedPdf.save();
    return mergedPdfBytes;
  }

  async fillForms(pdfBytes: Uint8Array): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);

    let page1 = null,
      page2 = null,
      page3 = null,
      page4 = null,
      page5 = null,
      page6 = null,
      page7 = null,
      page8 = null;

    const pages = pdfDoc.getPages();

    page1 = pages[0];
    page2 = pages[1];
    page3 = pages[2];

    if (this.data.IsFirstOffer) {
      page4 = pages[3];
      page5 = pages[4];
      page6 = pages[5];
      page7 = pages[6];
      page8 = pages[7];

      await this.fillLicenseConsumer(page1, pdfDoc);
      await this.fillBuyerAggrement([page3, page4, page5], pdfDoc);
      await this.fillOfferFormPage([page6, page7, page8], pdfDoc);
    } else {
      await this.fillOfferFormPage([page1, page2, page3], pdfDoc);
    }

    return await pdfDoc.save();
  }

  async fillLicenseConsumer(page: PDFPage, pdfDoc: PDFDocument) {
    const fontBytes = await fetch('/assets/fonts/OpenSans-Bold.ttf').then(
      (res) => res.arrayBuffer()
    );
    const font = await pdfDoc.embedFont(fontBytes);

    this.drawCheck(page, 195, 340, 10);
    this.drawCheck(page, 310, 294, 10);
    this.drawCheck(page, 348, 269, 10);

    page.drawText('Opentrue', { x: 190, y: 171, size: 9, font });
    page.drawText('Licence', { x: 300, y: 171, size: 9, font });
    this.drawCheck(page, 437, 170, 9);
    page.drawText('Opentrue Real Estate', { x: 17, y: 145, size: 9, font });

    page.drawText('Number', { x: 190, y: 145, size: 9, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page.drawText(this.data.CoBuyer!.FullName, {
        x: 190,
        y: 90,
        size: 9,
        font,
      });
    }
    page.drawText(this.data.Buyer?.FullName ?? '', {
      x: 190,
      y: 115,
      size: 9,
      font,
    });

    this.drawCheck(page, 399, 116, 9);

    if (this.signatureBase64) {
      page.drawText('Signed at:', {
        x: 90,
        y: 123,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page.drawText(this.signDate ?? '', {
        x: 90,
        y: 115,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await this.addImage(this.signatureBase64 ?? '', 10, 105, page, pdfDoc);
    } else {
      page.drawText('Signature required', {
        x: 30,
        y: 115,
        size: 8,
        font,
        color: rgb(0, 0, 0),
      });
    }

    return page;
  }

  async fillBuyerAggrement(pages: PDFPage[], pdfDoc: PDFDocument) {
    const fontBytes = await fetch('/assets/fonts/OpenSans-Bold.ttf').then(
      (res) => res.arrayBuffer()
    );
    const font = await pdfDoc.embedFont(fontBytes);

    const page1 = pages[0];
    const page2 = pages[1];
    const page3 = pages[2];

    //page1

    page1.drawText('Opentrue', { x: 30, y: 692, size: 9, font });
    page1.drawText('date1', { x: 330, y: 637, size: 9, font });
    page1.drawText('date2', { x: 460, y: 637, size: 9, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page1.drawText(
        this.data.Buyer.FullName + ' & ' + this.data.CoBuyer?.FullName,
        { x: 70, y: 705, size: 9, font }
      );
    } else {
      page1.drawText(this.data.Buyer?.FullName ?? '', {
        x: 70,
        y: 705,
        size: 9,
        font,
      });
    }

    //page2
    this.drawCheck(page2, 46, 563, 10);
    this.drawCheck(page2, 120, 509, 10);
    page2.drawText('1.500', { x: 220, y: 509, size: 9, font });

    //page3
    // if (this.signatureBase64) {
    //   page3.drawText('Signed at:', {
    //     x: 217,
    //     y: 253,
    //     size: 7,
    //     font,
    //     color: rgb(0, 0, 1),
    //   });
    //   page3.drawText(this.signDate ?? '', {
    //     x: 217,
    //     y: 245,
    //     size: 7,
    //     font,
    //     color: rgb(0, 0, 1),
    //   });
    //   await this.addImage(this.signatureBase64 ?? '', 80, 235, page3, pdfDoc);
    // } else {
    //   page3.drawText('Signature required', {
    //     x: 80,
    //     y: 248,
    //     size: 7,
    //     font,
    //     color: rgb(0, 0, 0),
    //   });
    // }
  }

  async fillOfferFormPage(pages: PDFPage[], pdfDoc: PDFDocument) {
    const fontBytes = await fetch('/assets/fonts/OpenSans-Regular.ttf').then(
      (res) => res.arrayBuffer()
    );

    const font = await pdfDoc.embedFont(fontBytes);

    await this.fillOfferFormPage1(pages[0], font, pdfDoc);
    await this.fillOfferFormPage2(pages[1], font, pdfDoc);
    await this.fillOfferFormPage3(pages[2], font, pdfDoc);
  }

  async fillOfferFormPage1(page1: PDFPage, font: PDFFont, pdfDoc: PDFDocument) {
    page1.drawText(this.owner, { x: 120, y: 702, size: 9, font });
    page1.drawText(new Date().toLocaleDateString(), {
      x: 480,
      y: 700,
      size: 11,
      font,
    });
    page1.drawText(this.data.PropertyAddress, { x: 70, y: 683, size: 9, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page1.drawText(
        this.data.Buyer.FullName + ' & ' + this.data.CoBuyer?.FullName,
        { x: 470, y: 684, size: 9, font }
      );
    } else {
      page1.drawText(this.data.Buyer?.FullName ?? '', {
        x: 470,
        y: 684,
        size: 9,
        font,
      });
    }

    if (this.data.PayOptionTypeKey === 'Cash') {
      page1.drawText('X', {
        x: 370,
        y: 528,
        size: 9,
        font,
        color: rgb(0, 0, 0),
      });
    } else {
      page1.drawText('X', {
        x: 370,
        y: 544,
        size: 9,
        font,
        color: rgb(0, 0, 0),
      });
    }

    page1.drawText('(represent ourself)', { x: 472, y: 670, size: 9, font });
    page1.drawText(this.data.PropertyAddress, {
      x: 240,
      y: 642,
      size: 9,
      font,
    });
    page1.drawText(
      formatCurrency(this.data.PurchasePrice, 'en-US', '', 'USD', '1.0-0'),
      { x: 113, y: 544, size: 9, font }
    );
    page1.drawText(
      formatCurrency(this.data.InitialDeposit, 'en-US', '', 'USD', '1.0-0'),
      { x: 52, y: 529, size: 9, font }
    );
    page1.drawText(
      formatCurrency(this.data.AdditionalDeposit, 'en-US', '', 'USD', '1.0-0'),
      { x: 52, y: 512, size: 9, font }
    );

    page1.drawText(
      formatCurrency(
        this.calculateToBePaidAmount(),
        'en-US',
        '',
        'USD',
        '1.0-0'
      ),
      { x: 52, y: 495, size: 9, font }
    );

    page1.drawText(
      formatCurrency(this.data.PurchasePrice, 'en-US', '', 'USD', '1.0-0'),
      { x: 52, y: 450, size: 9, font }
    );

    page1.drawText(this.data.OfferValidityTime, {
      x: 135,
      y: 394,
      size: 9,
      font,
    });
    page1.drawText(
      new Date(this.data.OfferValidityDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
      }),
      { x: 300, y: 394, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.OfferValidityDate).getFullYear().toString().slice(2),
      { x: 405, y: 394, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.PSSignDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
      }),
      { x: 280, y: 347, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.PSSignDate).getFullYear().toString().slice(2),
      { x: 385, y: 347, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.ClosingDate).toLocaleDateString('en-US', {
        month: 'numeric',
        day: 'numeric',
      }),
      { x: 510, y: 300, size: 9, font }
    );
    page1.drawText(
      new Date(this.data.ClosingDate).getFullYear().toString().slice(2),
      { x: 552, y: 300, size: 9, font }
    );

    page1.drawText('Listing Brokerage', { x: 180, y: 254, size: 9, font });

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
        { x: 33, y: 123, size: 7, font }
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
        { x: 33, y: 108, size: 7, font }
      );
    }

    return page1;
  }

  async fillOfferFormPage2(page: PDFPage, font: PDFFont, pdfDoc: PDFDocument) {
    page.drawText(this.data.Buyer!.FullName, { x: 80, y: 715, size: 7, font });
    page.drawText(this.data.Buyer!.Address, { x: 18, y: 700, size: 9, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page.drawText(this.data.CoBuyer!.FullName, {
        x: 340,
        y: 715,
        size: 7,
        font,
      });
      page.drawText(
        this.data.CoBuyer?.IsSameAddressWithBuyer
          ? this.data.Buyer.Address.substring(0, 38)
          : this.data.CoBuyer!.Address.substring(0, 38),
        {
          x: 310,
          y: 700,
          size: 9,
          font,
        }
      );
      page.drawText(this.formatPhoneNumber(this.data.CoBuyer!.PhoneNumber), {
        x: 536,
        y: 700,
        size: 8,
        font,
      });
    }

    page.drawText(this.formatPhoneNumber(this.data.Buyer!.PhoneNumber), {
      x: 467,
      y: 700,
      size: 8,
      font,
    });

    if (this.signatureBase64) {
      page.drawText('Signed at:', {
        x: 217,
        y: 731,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page.drawText(this.signDate ?? '', {
        x: 217,
        y: 723,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await this.addImage(this.signatureBase64 ?? '', 80, 715, page, pdfDoc);
    } else {
      page.drawText('Signature required', {
        x: 40,
        y: 730,
        size: 7,
        font,
        color: rgb(0, 0, 0),
      });
    }
    return page;
  }

  async fillOfferFormPage3(page: PDFPage, font: PDFFont, pdfDoc: PDFDocument) {
    const checkBox = (x: number, y: number) => {
      page.drawText('X', { x, y, size: 9, font, color: rgb(0, 0, 0) });
    };

    if (this.signatureBase64) {
      page.drawText('Signed at:', {
        x: 260,
        y: 115,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page.drawText(this.signDate ?? new Date().toLocaleString(), {
        x: 260,
        y: 105,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await this.addImage(this.signatureBase64 ?? '', 160, 98, page, pdfDoc);
    } else {
      page.drawText('Signature required', {
        x: 165,
        y: 107,
        size: 7,
        font,
        color: rgb(0, 0, 0),
      });
    }

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page.drawText(this.data.CoBuyer?.FullName ?? '', {
        x: 390,
        y: 87,
        size: 9,
        font,
      });
    }

    page.drawText(this.data.Buyer?.FullName ?? '', {
      x: 90,
      y: 87,
      size: 9,
      font,
    });

    //Mortgage
    const mortgage = this.data.ContingencyData?.Mortgage;
    if (mortgage?.IsSelect) {
      checkBox(20, 673);

      page.drawText(this.calculateMortgageAmount(), {
        x: 120,
        y: 648,
        size: 9,
        font,
      });

      page.drawText(
        new Date(mortgage.FromDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        { x: 310, y: 636, size: 9, font }
      );

      page.drawText(
        new Date(mortgage.FromDate).getFullYear().toString().slice(2),
        { x: 390, y: 636, size: 9, font }
      );

      page.drawText(
        new Date(mortgage.ToDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        {
          x: 100,
          y: 578,
          size: 9,
          font,
        }
      );

      page.drawText(
        new Date(mortgage.ToDate).getFullYear().toString().slice(2),
        { x: 195, y: 578, size: 9, font }
      );
     } 
     //else {
    //   page.drawText(this.noData, { x: 150, y: 647, size: 9, font });
    //   page.drawText(this.noData, { x: 320, y: 635, size: 9, font });
    //   page.drawText(this.noData, { x: 110, y: 578, size: 9, font });
    // }

    //inspection
    const inspection = this.data.ContingencyData?.Inspection;
    if (inspection?.IsSelect) {
      checkBox(21, 555);
      page.drawText(
        new Date(inspection.FromDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        { x: 360, y: 541, size: 9, font }
      );
      page.drawText(
        new Date(inspection.FromDate).getFullYear().toString().slice(2),
        { x: 445, y: 541, size: 9, font }
      );

      page.drawText(
        new Date(inspection.ToDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        {
          x: 410,
          y: 495,
          size: 9,
          font,
        }
      );

      page.drawText(
        new Date(inspection.ToDate).getFullYear().toString().slice(2),
        { x: 515, y: 495, size: 9, font }
      );
        
      if (inspection.IsDefectAllowance)
        page.drawText(
          formatCurrency(
            inspection.DefectAllowance,
            'en-US',
            '',
            'USD',
            '1.0-0'
          ),
          {
            x: 170,
            y: 507,
            size: 9,
            font,
          }
        );
   //   else page.drawText(this.noData, { x: 200, y: 505, size: 9, font });
    } 
    // else {
    //   page.drawText(this.noData, { x: 380, y: 540, size: 9, font });
    //   page.drawText(this.noData, { x: 190, y: 505, size: 9, font });
    //   page.drawText(this.noData, { x: 430, y: 495, size: 9, font });
    // }

    //radon
    const radon = this.data.ContingencyData?.Radon;
    if (radon?.IsSelect) {
      checkBox(20, 460);
      page.drawText(
        new Date(radon.FromDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        {
          x: 360,
          y: 447,
          size: 9,
          font,
        }
      );
      page.drawText(
        new Date(radon.FromDate).getFullYear().toString().slice(2),
        { x: 437, y: 447, size: 9, font }
      );

      page.drawText(
        new Date(radon.ToDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        {
          x: 90,
          y: 400,
          size: 9,
          font,
        }
      );
      page.drawText(new Date(radon.ToDate).getFullYear().toString().slice(2), {
        x: 175,
        y: 400,
        size: 9,
        font,
      });
    }
    //  else {
    //   page.drawText(this.noData, { x: 350, y: 445, size: 9, font });
    //   page.drawText(this.noData, { x: 100, y: 400, size: 9, font });
    // }

    //pest
    const pest = this.data.ContingencyData?.Pest;
    if (pest?.IsSelect) {
      checkBox(21, 376);
      page.drawText(
        new Date(pest.FromDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        {
          x: 340,
          y: 363,
          size: 9,
          font,
        }
      );

      page.drawText(
        new Date(pest.FromDate).getFullYear().toString().slice(2),
        { x: 420, y: 363, size: 9, font }
      );

      page.drawText(
        new Date(pest.ToDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        }),
        {
          x: 410,
          y: 328,
          size: 9,
          font,
        }
      );

      page.drawText(new Date(pest.ToDate).getFullYear().toString().slice(2), {
        x: 505,
        y: 328,
        size: 9,
        font,
      });
    }
    //  else {
    //   page.drawText(this.noData, { x: 350, y: 363, size: 9, font });
    //   page.drawText(this.noData, { x: 410, y: 328, size: 9, font });
    // }

    //leadPaint
    const leadPaint = this.data.ContingencyData?.LeadPaint;
    if (leadPaint?.IsSelect) {
      checkBox(21, 293);
    }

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

  addImage = async (
    imageUrl: string,
    x: number,
    y: number,
    pdfPage: PDFPage,
    pdfDoc: PDFDocument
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

  async getPdfBytes(pdfPath: string) {
    return await firstValueFrom(
      this.http.get(pdfPath, {
        responseType: 'arraybuffer',
      })
    );
  }

  drawCheck(page: PDFPage, x: number, y: number, size = 10) {
    page.drawLine({
      start: { x: x + size * 0.15, y: y + size * 0.45 },
      end: { x: x + size * 0.4, y: y + size * 0.2 },
      thickness: 1.2,
    });
    page.drawLine({
      start: { x: x + size * 0.4, y: y + size * 0.2 },
      end: { x: x + size * 0.85, y: y + size * 0.8 },
      thickness: 1.2,
    });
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
      this.dialogRef.close(this.pendingFiles);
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
