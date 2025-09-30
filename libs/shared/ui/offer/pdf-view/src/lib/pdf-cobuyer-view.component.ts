import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  Component,
  EventEmitter,
  Inject,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import fontkit from '@pdf-lib/fontkit';
import { DialogService } from '@shared/common-methods';
import { PDFDocument, PDFImage, PDFPage, rgb } from 'pdf-lib';

@Component({
  selector: 'app-pdf-cobuyer-view',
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
export class PdfCoBuyerViewComponent implements OnInit {
  @ViewChild('pdfContent', { static: false }) pdfContent: any;
  @Output() pdfBase64 = new EventEmitter<string>();

  pdfUrl?: SafeResourceUrl;
  blobUrl!: string;
  signatureBase64?: string;
  signDate?: string;
  pdfBase64Data?: string;

  constructor(
    @Inject(DIALOG_DATA) public data: string,
    private alertService: AlertService,
    private sanitizer: DomSanitizer,
    public dialogService: DialogService,
    public dialog: Dialog,
    public dialogRef: DialogRef
  ) {}

  async ngOnInit() {
    await this.fillForm();
  }

  async fillForm(): Promise<void> {
    const pdfBytes = Uint8Array.from(atob(this.data), (c) => c.charCodeAt(0));
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch('/assets/fonts/OpenSans-Regular.ttf').then(
      (res) => res.arrayBuffer()
    );
    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();
    const page2 = pages[1];
    const page3 = pages[2];

    const addImage = async (
      imageUrl: string,
      x: number,
      y: number,
      pdfPage: PDFPage
    ) => {
      if (imageUrl) {
        const image = await this.embedPhoto(imageUrl, pdfDoc);
        pdfPage.drawImage(image, { x, y, width: 120, height: 50 });
      }
    };

    if (this.signatureBase64) {
      page2.drawText('Signed at:', {
        x: 500,
        y: 733,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page2.drawText(this.signDate ?? '', {
        x: 500,
        y: 723,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await addImage(this.signatureBase64, 325, 705, page2);

      page3.drawText('Signed at:', {
        x: 500,
        y: 117,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page3.drawText(this.signDate ?? '', {
        x: 500,
        y: 107,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await addImage(this.signatureBase64, 365, 100, page3);
    }else{

       page2.drawText('Signature required', {
        x: 435,
        y: 730,
        size: 7,
        font,
        color: rgb(0, 0, 0),
      });

       page3.drawText('Signature required', {
        x: 465,
        y: 107,
        size: 7,
        font,
        color: rgb(0, 0, 0),
      });
    }

    const savedPdf = await pdfDoc.save();
    const blob = new Blob([savedPdf], { type: 'application/pdf' });

    this.blobUrl = URL.createObjectURL(blob);
    const base = document.baseURI.replace(/\/$/, '');
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `${base}/assets/pdfjs/custom-viewer.html?file=${encodeURIComponent(
        this.blobUrl
      )}#zoom=page-width`
    );
    this.pdfBase64Data = await this.uint8ToBase64(savedPdf);
  }

  sanitizeUrl(blobUrl: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
  }

  async embedPhoto(url: string, pdfDoc: PDFDocument): Promise<PDFImage> {
    const signatureImageBytes = await fetch(url).then((res) =>
      res.arrayBuffer()
    );
    return await pdfDoc.embedPng(signatureImageBytes);
  }

  download() {
    const link = document.createElement('a');
    link.href = this.blobUrl;
    link.download = 'opentrue-real-estate.pdf';
    link.click();
  }

  close() {
    this.dialogRef.close('');
  }

  submit() {
    if (!this.signatureBase64) {
      this.alertService.open({
        message: 'You are required to sign this document before proceeding.',
        type: 'warning',
      });
    } else {
      this.dialogRef.close(this.signatureBase64 ? this.pdfBase64Data : '');
    }
  }

  async openSignature() {
    this.dialogService.openSignature(async (res) => {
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
      await this.fillForm();
    });
  }

  private async uint8ToBase64(uint8Array: Uint8Array): Promise<string> {
    const blob = new Blob([uint8Array], { type: 'application/pdf' });
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
