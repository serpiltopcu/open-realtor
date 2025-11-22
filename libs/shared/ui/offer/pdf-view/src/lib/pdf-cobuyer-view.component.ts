import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  DocumentTypeKeyModel,
  FileWithType,
  GetPdfDocumentResponseModel,
} from '@open-realtor/open-realtor/offers/data-access/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import fontkit from '@pdf-lib/fontkit';
import { DialogService, PdfHelperService } from '@shared/common-methods';
import { PDFDocument, PDFFont, PDFPage, rgb } from 'pdf-lib';

// --- Interfaces & Config ---
interface SignatureCoords {
  textX: number;
  textY: number;
  imgX: number;
  imgY: number;
  reqX: number;
  reqY: number;
  dateOffset?: number; // Y offset between date and "Signed at"
}

@Component({
  selector: 'app-pdf-cobuyer-view',
  template: `
    <div class="d-flex flex-column min-vh-100 position-relative">
      <!-- HEADER -->
      <header class="bg-dark text-white py-2 shadow-sm" style="z-index: 10;">
        <div
          class="container-fluid d-flex align-items-center justify-content-between gap-2"
        >
          <button
            class="btn btn-light btn-sm d-flex align-items-center gap-2"
            (click)="close()"
          >
            <i class="bi bi-arrow-left"></i>
            <span class="d-none d-sm-inline">Back</span>
          </button>

          <span class="fw-bold flex-grow-1 text-center"
            >Opentrue Document Viewer</span
          >

          <div class="d-flex gap-2">
            <button
              *ngIf="!signatureBase64 && isEditable"
              class="btn btn-outline-light btn-sm"
              (click)="openSignature()"
            >
              <i class="bi bi-pen"></i>
              <span class="d-none d-sm-inline">Sign</span>
            </button>
            <button
              *ngIf="signatureBase64"
              class="btn btn-outline-light btn-sm"
              (click)="openSignature()"
            >
              <i class="bi bi-arrow-counterclockwise"></i>
              <span class="d-none d-sm-inline">Re-Sign</span>
            </button>
            <button
              class="btn btn-light btn-sm"
              (click)="pdfHelperService.download(blobUrl)"
            >
              <i class="bi bi-download"></i>
            </button>
            <button
              class="btn btn-primary btn-sm px-3"
              *ngIf="isEditable"
              (click)="submit()"
            >
              Submit
            </button>
          </div>
        </div>
      </header>

      <!-- PDF VIEWER BODY -->
      <div
        class="flex-grow-1 bg-light position-relative d-flex justify-content-center align-items-center"
      >
        <ng-container *ngIf="pdfUrl; else loadingTpl">
          <iframe [src]="pdfUrl" class="w-100 border-0"></iframe>
        </ng-container>

        <ng-template #loadingTpl>
          <div class="text-center text-muted">
            <div class="spinner-border text-primary mb-2" role="status"></div>
            <p>Preparing document...</p>
          </div>
        </ng-template>

        <!-- Floating Mobile Action Bar -->
        <div
          *ngIf="isEditable"
          class="position-absolute bottom-0 start-50 translate-middle-x mb-4 d-flex gap-2 shadow rounded-pill p-2 bg-white border d-md-none"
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
export class PdfCoBuyerViewComponent implements OnInit {
  @Output() pdfBase64 = new EventEmitter<string>();

  pdfUrl?: SafeResourceUrl;
  blobUrl!: string;
  signatureBase64?: string;
  signDate?: string;
  pdfBase64Data?: string;
  isEditable: boolean = true;

  private fontBold!: PDFFont;
  private pendingFiles: FileWithType[] = [];

  constructor(
    @Inject(DIALOG_DATA) public data: GetPdfDocumentResponseModel,
    private alertService: AlertService,
    private sanitizer: DomSanitizer,
    public pdfHelperService: PdfHelperService,
    public dialogService: DialogService,
    public dialogRef: DialogRef
  ) {}

  async ngOnInit() {
    await this.initPdf();
  }

  async mergePDFs() {
    const mergedPdf = await PDFDocument.create();

    this.isEditable = this.data.IsEditable ?? true;
    const pdf2 = await PDFDocument.load(this.data.File);

    if (this.data.IsFirstOffer) {
      const pdf1 = await PDFDocument.load(this.data.MAFile);

      const pdf1Pages = await mergedPdf.copyPages(pdf1, pdf1.getPageIndices());
      pdf1Pages.forEach((page) => mergedPdf.addPage(page));
    }
    const pdf2Pages = await mergedPdf.copyPages(pdf2, pdf2.getPageIndices());
    pdf2Pages.forEach((page) => mergedPdf.addPage(page));

    const mergedPdfBytes = await mergedPdf.save();
    return mergedPdfBytes;
  }
  /**
   * Initialize PDF: Merge, Fill, and Display
   */
  async initPdf() {
    try {
      const mergedPdfBytes = await this.mergePDFs();

      const pdfDoc = await PDFDocument.load(mergedPdfBytes);
      pdfDoc.registerFontkit(fontkit);
      await this.loadFonts(pdfDoc);

      // 3. Apply Logic (Fill Forms/Signatures)
      await this.processPages(pdfDoc);

      // 4. Save & Render
      const filledPdf = await pdfDoc.save();
      this.prepareBlob(filledPdf);
      this.pendingFiles = await this.pdfHelperService.preparePartsForSubmit(
        this.data.PdfName,
        filledPdf,
        DocumentTypeKeyModel.CoBuyerPdfDocument
      );
    } catch (error) {
      console.error('Error generating PDF:', error);
      this.alertService.open({ message: 'Failed to load PDF.', type: 'error' });
    }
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

  /**
   * Centralized Page Processing Logic
   */
  private async processPages(pdfDoc: any) {
    const pages = pdfDoc.getPages();

    if (this.data.IsFirstOffer) {
      // Page 1: License Consume
      await this.signPage(pages[0], this.fontBold, {
        reqX: 60,
        reqY: 92,
        textX: 90,
        textY: 99,
        imgX: 10,
        imgY: 80,
      });

      // Pages 6,7,8: Offer Form
      await this.signPage(pages[6], this.fontBold, {
        reqX: 460,
        reqY: 725,
        textX: 470,
        textY: 732,
        imgX: 350,
        imgY: 715,
        dateOffset: 8,
      });
      await this.signPage(pages[7], this.fontBold, {
        reqX: 470,
        reqY: 92,
        textX: 510,
        textY: 95,
        imgX: 435,
        imgY: 77,
      });
    } else {
      // Only Offer Form
      await this.signPage(pages[1], this.fontBold, {
        reqX: 460,
        reqY: 725,
        textX: 470,
        textY: 732,
        imgX: 350,
        imgY: 715,
        dateOffset: 10,
      });
      await this.signPage(pages[2], this.fontBold, {
        reqX: 470,
        reqY: 92,
        textX: 510,
        textY: 95,
        imgX: 435,
        imgY: 77,
      });
    }
  }

  /**
   * GENERIC: Draws Signature, Date, and 'Signed at' text on a page
   */
  private async signPage(
    page: PDFPage,
    font: PDFFont,
    coords: SignatureCoords
  ) {
    const dateOffset = coords.dateOffset || 8;
    const fontSize = 7;
    // Ensure rgb is available or fallback if library missing
    const colorBlue = typeof rgb !== 'undefined' ? rgb(0, 0, 1) : null;
    const colorBlack = typeof rgb !== 'undefined' ? rgb(0, 0, 0) : null;

    if (this.signatureBase64) {
      page.drawText('Signed at:', {
        x: coords.textX,
        y: coords.textY,
        size: fontSize,
        font,
        color: colorBlue,
      });

      page.drawText(this.signDate ?? '', {
        x: coords.textX,
        y: coords.textY - dateOffset,
        size: fontSize,
        font,
        color: colorBlue,
      });

      // Embed signature logic inside helper to keep this clean
      await this.drawSignatureImage(
        page,
        this.signatureBase64,
        coords.imgX,
        coords.imgY
      );
    } else {
      if (this.isEditable)
        page.drawText('Signature required', {
          x: coords.reqX,
          y: coords.reqY,
          size: fontSize,
          font,
          color: colorBlack,
        });
    }
  }

  private async drawSignatureImage(
    page: PDFPage,
    base64: string,
    x: number,
    y: number
  ) {
    // Use the doc reference from the page object
    // In pdf-lib, page.doc gives access to the document context
    const doc = page.doc;
    const image = await doc.embedPng(base64);

    page.drawImage(image, {
      x,
      y,
      width: 90,
      height: 30,
    });
  }

  private async loadFonts(pdfDoc: any) {
    const [boldBytes, regularBytes] = await Promise.all([
      fetch('/assets/fonts/OpenSans-Bold.ttf').then((res) => res.arrayBuffer()),
      fetch('/assets/fonts/OpenSans-Regular.ttf').then((res) =>
        res.arrayBuffer()
      ),
    ]);

    this.fontBold = await pdfDoc.embedFont(boldBytes);
  }

  // --- Actions ---

  close() {
    this.dialogRef.close('');
  }

  submit() {
    if (!this.signatureBase64) {
      this.alertService.open({
        message: 'Please sign the document before submitting.',
        type: 'warning',
      });
      return;
    }
    this.dialogRef.close(this.pendingFiles);
  }

  openSignature() {
    this.dialogService.openSignature(async (res: string) => {
      if (res) {
        this.signatureBase64 = res;
        this.signDate = this.pdfHelperService.getDatetime();
        await this.initPdf();
      }
    });
  }
}
