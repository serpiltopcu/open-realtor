import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { formatCurrency, Location } from '@angular/common';
import {
  Component,
  EventEmitter,
  Inject,
  OnInit,
  Optional,
  Output,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { OfferDataForViewModel } from '@open-realtor/form/data-access';
import {
  DocumentTypeKeyModel,
  FileWithType,
  OffersService,
} from '@open-realtor/open-realtor/offers/data-access/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import fontkit from '@pdf-lib/fontkit';
import {
  DialogService,
  OfferCommonMethodService,
  PdfHelperService,
} from '@shared/common-methods';
import { PDFDocument, PDFFont, PDFPage, rgb } from 'pdf-lib';
import { of } from 'rxjs';

@Component({
  selector: 'app-pdf-view',
  template: `
    <div class="d-flex flex-column min-vh-100 position-relative">
      <!-- HEADER -->
      <header class="bg-dark text-white py-2 shadow-sm" style="z-index: 10;">
        <div
          class="container-fluid d-flex align-items-center justify-content-between gap-2"
        >
          <button
            *ngIf="!isMobileDevice"
            class="btn btn-light btn-sm d-flex align-items-center gap-2"
            (click)="close()"
          >
            <i class="bi bi-arrow-left"></i>
            <span class="d-none d-sm-inline">Back</span>
          </button>

          <span class="fw-bold flex-grow-1 text-center">Opentrue Review</span>

          <div class="d-flex gap-2">
            <ng-container *ngIf="!signatureBase64; else signedButtons">
              <button
                class="btn btn-outline-light btn-sm"
                (click)="openSignature()"
              >
                <i class="bi bi-pen"></i>
                <span class="d-none d-sm-inline">Sign</span>
              </button>
            </ng-container>
            <ng-template #signedButtons>
              <button
                class="btn btn-outline-light btn-sm"
                (click)="openSignature()"
              >
                <i class="bi bi-arrow-counterclockwise"></i>
                <span class="d-none d-sm-inline">Re-Sign</span>
              </button>
            </ng-template>

            <button
              class="btn btn-light btn-sm"
              (click)="pdfHelperService.download(blobUrl)"
            >
              <i class="bi bi-download"></i>
            </button>
            <button class="btn btn-primary btn-sm px-3" (click)="submit()">
              Submit
            </button>
          </div>
        </div>
      </header>

      <!-- BODY -->
      <div
        class="flex-grow-1 bg-light position-relative d-flex justify-content-center align-items-center"
      >
        <ng-container *ngIf="pdfUrl; else loadingTpl">
          <iframe [src]="pdfUrl" class="w-100  border-0"></iframe>
        </ng-container>
        <ng-template #loadingTpl>
          <div class="text-center text-muted">
            <div class="spinner-border text-primary mb-2" role="status"></div>
            <p>Generating Document...</p>
          </div>
        </ng-template>

        <div
          class="position-absolute bottom-0 start-50 translate-middle-x mb-4 d-flex gap-2 shadow rounded-pill p-2 bg-white border"
        >
          <button
            class="btn btn-dark rounded-pill btn-sm px-3"
            (click)="openSignature()"
          >
            {{ signatureBase64 ? 'Re-Sign' : '👉 Sign Here' }}
          </button>
          <button
            *ngIf="signatureBase64"
            class="btn btn-primary rounded-pill btn-sm px-3"
            (click)="submit()"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
    <app-spinner *ngIf="isLoading"></app-spinner>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
        overflow: hidden;
      }
      iframe {
        height: calc(100vh - 50px);
      }
    `,
  ],
})
export class PdfViewComponent implements OnInit {
  @Output() pdfBase64 = new EventEmitter<string>();

  isLoading: boolean = false;
  pdfUrl?: SafeResourceUrl;
  blobUrl!: string;
  signatureBase64?: string;
  signDate?: string;
  private pendingFiles: FileWithType[] = [];

  // Fonts
  private fontBold!: PDFFont;
  private fontRegular!: PDFFont;

  // Colors (loaded dynamically to avoid runtime crash if shimmed)
  private colorBlue: any;
  private colorBlack: any;
  offerId!: string | null;
  isMobileDevice: boolean = false;

  constructor(
    private alertService: AlertService,
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    private offersService: OffersService,
    private dialogService: DialogService,
    private location: Location,
    private offerCommonMethodService: OfferCommonMethodService,
    public pdfHelperService: PdfHelperService,
    @Optional() @Inject(DIALOG_DATA) public data?: OfferDataForViewModel ,
    @Optional() public dialogRef?: DialogRef | null
  ) {
    this.isMobileDevice = this.isMobile();
    if (this.isMobileDevice)
      this.route.paramMap.subscribe((params) => {
        this.offerId = params.get('offerId');
      });
  }

  async ngOnInit() {
    // Initialize colors safely
    if (typeof rgb !== 'undefined') {
      this.colorBlue = rgb(0, 0, 1);
      this.colorBlack = rgb(0, 0, 0);
    }
    if (this.isMobileDevice && this.offerId) {
      this.offersService.getDetail({ Id: this.offerId }).subscribe((res) => {
        if (!res) {
          this.alertService.open({
            message:
              'Offer data not found. Use PdfDataService.setPdfData() before routing.',
            type: 'warning',
          });
        }

        this.data = {
          ...res.Result,
          PdfName: (res.Result as any).PdfName ?? '',
        } as OfferDataForViewModel;

        this.initPdf()
          .then(() => {
            console.log('PDF başarıyla başlatıldı.');
          })
          .catch((error) => {
            console.error('PDF başlatılırken hata:', error);
          });
      });
    } else if (this.data != null && !Array.isArray(this.data)) {
      console.log(this.data);
      this.initPdf();
    } else {
      window.location.href = window.location.origin;
    }
  }

  async initPdf() {
    try {
      const mergedPdfBytes = await this.pdfHelperService.mergePDFs(
        this.data.IsFirstOffer
      );

      // Load Doc & Fonts
      const pdfDoc = await PDFDocument.load(mergedPdfBytes);
      pdfDoc.registerFontkit(fontkit);
      await this.loadFonts(pdfDoc);

      // Process Pages
      await this.processPages(pdfDoc);

      // Save & Prepare
      const filledPdf = await pdfDoc.save();
      this.prepareBlob(filledPdf);
      this.pendingFiles = await this.pdfHelperService.preparePartsForSubmit(
        this.data.PdfName,
        filledPdf,
        DocumentTypeKeyModel.BuyerPdfDocument
      );
    } catch (err) {
      console.error('PDF Generation failed', err);
      this.alertService.open({
        message: 'Error generating PDF',
        type: 'error',
      });
    }
  }

  private isMobile(): boolean {
    // Basit ama pratik: userAgent kontrolü. Gerekirse native app içi özel kontrol ekle.
    return /Mobi|Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  }

  private async loadFonts(pdfDoc: any) {
    const [bold, regular] = await Promise.all([
      fetch('/assets/fonts/OpenSans-Bold.ttf').then((res) => res.arrayBuffer()),
      fetch('/assets/fonts/OpenSans-Regular.ttf').then((res) =>
        res.arrayBuffer()
      ),
    ]);
    this.fontBold = await pdfDoc.embedFont(bold);
    this.fontRegular = await pdfDoc.embedFont(regular);
  }

  private prepareBlob(bytes: Uint8Array) {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    this.blobUrl = URL.createObjectURL(blob);
    const base = document.baseURI.replace(/\/$/, '');
    const url = `${base}/assets/pdfjs/custom-viewer.html?file=${encodeURIComponent(
      this.blobUrl
    )}#zoom=page-width`;
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  // --- Page Processing Logic ---

  private async processPages(pdfDoc: any) {
    const pages = pdfDoc.getPages();

    if (this.data.IsFirstOffer) {
      // Indices: 0=License, 1=Skipped?, 2,3,4=BuyerAgreement, 5,6,7=OfferForm
      await this.fillLicenseConsumer(pages[0], pdfDoc);
      await this.fillBuyerAgreement([pages[2], pages[3], pages[4]], pdfDoc);
      await this.fillOfferForm([pages[5], pages[6], pages[7]], pdfDoc);
    } else {
      // Indices: 0,1,2=OfferForm
      await this.fillOfferForm([pages[0], pages[1], pages[2]], pdfDoc);
    }
  }

  // --- Specific Form Fillers ---

  private async fillLicenseConsumer(page: PDFPage, doc: any) {
    const f = this.fontBold; // Use Bold for this page per original code

    this.drawCheck(page, 195, 340);
    this.drawCheck(page, 310, 294);
    this.drawCheck(page, 348, 269);

    this.drawText(page, 'Opentrue', 190, 171, f);
    this.drawText(page, 'Licence', 300, 171, f);
    this.drawCheck(page, 437, 170, 9);
    this.drawText(page, 'Opentrue Real Estate', 17, 145, f);
    this.drawText(page, 'Number', 190, 145, f);

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      this.drawText(page, this.data.CoBuyer!.FullName, 190, 90, f);
    }
    this.drawText(page, this.data.Buyer?.FullName ?? '', 190, 115, f);
    this.drawCheck(page, 399, 116, 9);

    await this.handleSignature(page, doc, 90, 123, 10, 105);
  }

  private async fillBuyerAgreement(pages: PDFPage[], doc: any) {
    const f = this.fontBold;
    const [p1, p2, p3] = pages;

    // Page 1
    this.drawText(p1, 'Opentrue', 30, 692, f);
    this.drawText(p1, 'date1', 330, 637, f);
    this.drawText(p1, 'date2', 460, 637, f);

    const buyerName = this.data.Buyer?.WillBuyWithSomeoneElse
      ? `${this.data.Buyer.FullName} & ${this.data.CoBuyer?.FullName}`
      : this.data.Buyer?.FullName ?? '';
    this.drawText(p1, buyerName, 70, 705, f);

    // Page 2
    this.drawCheck(p2, 46, 563);
    this.drawCheck(p2, 120, 509);
    this.drawText(p2, '1.500', 220, 509, f);

    // Page 3 (Signature commented out in original, keeping logic if needed)

    await this.handleSignature(p3, doc, 480, 353, 380, 330, 10);
    this.drawText(p3, this.data.Buyer?.FullName ?? '', 310, 340, f);

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      this.drawText(p3, this.data.CoBuyer!.FullName, 310, 289, f);
    }
  }

  private async fillOfferForm(pages: PDFPage[], doc: any) {
    const f = this.fontRegular; // Offer form uses Regular font
    const [p1, p2, p3] = pages;

    // --- Page 1 ---
    this.drawText(p1, 'Owner(s) of Record', 120, 702, f);
    this.drawText(p1, new Date().toLocaleDateString(), 480, 700, f, 11);
    this.drawText(p1, this.data.PropertyAddress, 70, 683, f);

    const names = this.data.Buyer?.WillBuyWithSomeoneElse
      ? `${this.data.Buyer.FullName} & ${this.data.CoBuyer?.FullName}`
      : this.data.Buyer?.FullName ?? '';
    this.drawText(p1, names, 470, 684, f);

    // Cash Option Checkbox
    const cashY = this.data.PayOptionTypeKey === 'Cash' ? 528 : 544;
    this.drawText(p1, 'X', 370, cashY, f, 9, this.colorBlack);

    this.drawText(p1, '(represent ourself)', 472, 670, f);
    this.drawText(p1, this.data.PropertyAddress, 240, 642, f);

    // Financials
    this.drawCurrency(p1, this.data.PurchasePrice, 113, 544, f);
    this.drawCurrency(p1, this.data.InitialDeposit, 52, 529, f);
    this.drawCurrency(p1, this.data.AdditionalDeposit, 52, 512, f);
    this.drawCurrency(p1, this.calculateToBePaidAmount(), 52, 495, f);
    this.drawCurrency(p1, this.data.PurchasePrice, 52, 450, f);

    // Dates
    this.drawText(p1, this.data.OfferValidityTime, 135, 394, f);
    this.drawSplitDate(p1, this.data.OfferValidityDate, 300, 394, 405, 394, f);
    this.drawSplitDate(p1, this.data.PSSignDate, 280, 347, 385, 347, f);

    // Closing Date (Numeric Month)
    const cd = new Date(this.data.ClosingDate);
    this.drawText(
      p1,
      cd.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }),
      510,
      300,
      f
    );
    this.drawText(p1, cd.getFullYear().toString().slice(2), 552, 300, f);

    this.drawText(p1, 'Listing Brokerage', 180, 254, f);

    // Escalation Clause
    if (this.data.EscalationClause?.IsSelect) {
      const inc = this.fmtMoney(this.data.EscalationClause.IncrementAmount);
      const max = this.fmtMoney(this.data.EscalationClause.MaximumOfferPrice);
      const base = this.fmtMoney(this.data.PurchasePrice);

      this.drawText(
        p1,
        `Buyer agrees to pay ${inc} more than any bona fide competing offer, not to exceed ${max}. Seller must provide a copy of the competing offer. If no competing offer exists, the`,
        33,
        123,
        f,
        7
      );
      this.drawText(p1, ` purchase price remains ${base}.`, 33, 108, f, 7);
    }

    // --- Page 2 ---
    this.drawText(p2, this.data.Buyer!.FullName, 80, 715, f, 7);
    this.drawText(p2, this.data.Buyer!.Address, 18, 700, f);

    if (this.data.Buyer?.WillBuyWithSomeoneElse && this.data.CoBuyer) {
      this.drawText(p2, this.data.CoBuyer.FullName, 340, 715, f, 7);
      const addr = this.data.CoBuyer.IsSameAddressWithBuyer
        ? this.data.Buyer!.Address
        : this.data.CoBuyer.Address;
      this.drawText(p2, addr.substring(0, 38), 310, 700, f);
      this.drawText(
        p2,
        this.formatPhoneNumber(this.data.CoBuyer.PhoneNumber),
        536,
        700,
        f,
        8
      );
    }
    this.drawText(
      p2,
      this.formatPhoneNumber(this.data.Buyer!.PhoneNumber),
      467,
      700,
      f,
      8
    );

    await this.handleSignature(p2, doc, 180, 731, 80, 715);

    // --- Page 3 ---
    await this.handleSignature(p3, doc, 260, 95, 135, 77, 10);

    const bName = this.data.Buyer?.FullName ?? '';
    const coName = this.data.Buyer?.WillBuyWithSomeoneElse
      ? this.data.CoBuyer?.FullName ?? ''
      : '';
    this.drawText(p3, bName, 90, 87, f);
    if (coName) this.drawText(p3, coName, 390, 87, f);

    // Contingencies
    const cont = this.data.ContingencyData;

    // Mortgage
    if (cont?.Mortgage?.IsSelect) {
      this.drawX(p3, 20, 673, f);
      this.drawText(p3, this.calculateMortgageAmount(), 120, 648, f);
      this.drawSplitDate(p3, cont.Mortgage.FromDate, 310, 636, 390, 636, f);
      this.drawSplitDate(p3, cont.Mortgage.ToDate, 100, 578, 195, 578, f);
    }

    // Inspection
    if (cont?.Inspection?.IsSelect) {
      this.drawX(p3, 21, 555, f);
      this.drawSplitDate(p3, cont.Inspection.FromDate, 360, 541, 445, 541, f);
      this.drawSplitDate(p3, cont.Inspection.ToDate, 410, 495, 515, 495, f);
      if (cont.Inspection.IsDefectAllowance) {
        this.drawCurrency(p3, cont.Inspection.DefectAllowance, 170, 507, f);
      }
    }

    // Radon
    if (cont?.Radon?.IsSelect) {
      this.drawX(p3, 20, 460, f);
      this.drawSplitDate(p3, cont.Radon.FromDate, 360, 447, 437, 447, f);
      this.drawSplitDate(p3, cont.Radon.ToDate, 90, 400, 175, 400, f);
    }

    // Pest
    if (cont?.Pest?.IsSelect) {
      this.drawX(p3, 21, 376, f);
      this.drawSplitDate(p3, cont.Pest.FromDate, 340, 363, 420, 363, f);
      this.drawSplitDate(p3, cont.Pest.ToDate, 410, 328, 505, 328, f);
    }

    // Lead Paint
    if (cont?.LeadPaint?.IsSelect) {
      this.drawX(p3, 21, 293, f);
    }
  }

  // --- Helper Methods for Drawing ---

  /** Draws simple text with default size 9 */
  private drawText(
    page: PDFPage,
    text: string | number,
    x: number,
    y: number,
    font: PDFFont,
    size = 9,
    color?: any
  ) {
    if (!text && text !== 0) return;
    page.drawText(String(text), {
      x,
      y,
      size,
      font,
      color: color || this.colorBlack,
    });
  }

  /** Draws currency formatted text */
  private drawCurrency(
    page: PDFPage,
    val: any,
    x: number,
    y: number,
    font: PDFFont
  ) {
    const text = this.fmtMoney(val);
    this.drawText(page, text, x, y, font);
  }

  /** Draws 'X' mark */
  private drawX(page: PDFPage, x: number, y: number, font: PDFFont) {
    this.drawText(page, 'X', x, y, font, 9, this.colorBlack);
  }

  /** Draws Date split into "Month Day" and "YY" */
  private drawSplitDate(
    page: PDFPage,
    dateVal: any,
    xDate: number,
    yDate: number,
    xYear: number,
    yYear: number,
    font: PDFFont
  ) {
    if (!dateVal) return;
    const d = new Date(dateVal);
    this.drawText(
      page,
      d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }),
      xDate,
      yDate,
      font
    );
    this.drawText(
      page,
      d.getFullYear().toString().slice(2),
      xYear,
      yYear,
      font
    );
  }

  private drawCheck(page: PDFPage, x: number, y: number, size = 10) {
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

  private async handleSignature(
    page: PDFPage,
    doc: any,
    txtX: number,
    txtY: number,
    imgX: number,
    imgY: number,
    dateOffset = 8
  ) {
    const f = this.fontBold || this.fontRegular; // Fallback

    if (this.signatureBase64) {
      this.drawText(page, 'Signed at:', txtX, txtY, f, 7, this.colorBlue);
      this.drawText(
        page,
        this.signDate ?? '',
        txtX,
        txtY - dateOffset,
        f,
        7,
        this.colorBlue
      );

      const img = await doc.embedPng(this.signatureBase64);
      page.drawImage(img, { x: imgX, y: imgY, width: 90, height: 30 });
    } else {
      this.drawText(
        page,
        'Signature required',
        imgX + 20,
        txtY - dateOffset + 2,
        f,
        7,
        this.colorBlack
      );
    }
  }

  // --- Utilities ---

  private fmtMoney(val: any): string {
    if (!val && val !== 0) return '';
    return formatCurrency(Number(val), 'en-US', '', 'USD', '1.0-0');
  }

  private calculateToBePaidAmount(): number {
    return (
      (this.data.PurchasePrice || 0) -
      (this.data.InitialDeposit || 0) -
      (Number(this.data.AdditionalDeposit) || 0)
    );
  }

  private calculateMortgageAmount(): string {
    const price = this.data.PurchasePrice || 0;
    const down = this.data.DownPayment || 0;
    return this.fmtMoney((price * (100 - down)) / 100);
  }

  private formatPhoneNumber(raw: string): string {
    const d = raw.replace(/\D/g, '');
    return d.length === 10
      ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`
      : raw;
  }

  // --- File Splitting Logic ---

  close() {
    if (!this.isMobileDevice) {
      this.dialogRef.close('');
    } else {
      this.location.back();
    }
  }

  submit() {
    if (!this.signatureBase64) {
      this.alertService.open({
        message: 'Sign required before submitting.',
        type: 'warning',
      });
      return;
    }
    if (!this.isMobileDevice) {
      this.dialogRef.close(this.pendingFiles);
      return;
    }

    try {
      this.updatePdfForMobile();
    } catch (err) {
      this.alertService.open({ message: 'Submit failed', type: 'error' });
      console.error(err);
    }
  }

  openSignature() {
    this.dialogService.openSignature(async (res: any) => {
      if (!res) return;
      this.signatureBase64 = res;
      this.signDate = this.pdfHelperService.getDatetime();
      await this.initPdf();
    });
  }

  updatePdfForMobile() {debugger
    this.isLoading = true;
    const attachments = this.pendingFiles;
    if (attachments.length === 0) return of('NO_UPLOAD');

    return this.offerCommonMethodService
      .uploadAttachmentsSequentially$(attachments, this.offerId!)
      .subscribe({
        next: (_) => {    this.isLoading = false;
          this.dialogService.openThankYou({
            hasCoBuyer: this.data.Buyer?.WillBuyWithSomeoneElse ?? false,
            isHideRating: true,
          } as any);
        },
        error: (err) =>{ this.isLoading = false;
          this.alertService.open({
            message: err?.message ?? 'Error',
            type: 'warning',
          })}
      });
  }
}
