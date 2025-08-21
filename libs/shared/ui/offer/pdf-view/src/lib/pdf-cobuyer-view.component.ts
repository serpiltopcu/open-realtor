import {
  Component,
  EventEmitter,
  Inject,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { PDFDocument, PDFImage, PDFPage, rgb } from 'pdf-lib';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import fontkit from '@pdf-lib/fontkit';
import { DialogService } from '@shared/common-methods';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Component({
  selector: 'app-pdf-cobuyer-view',
  template: `
    <div class="dialog-header">
      <button (click)="close()" class="back-btn">← Back to Form</button>
      <span class="title">Opentrue</span>
      <div class="actions">
        <button
          class="download-btn"
          (click)="openSignature()"
          *ngIf="!signatureBase64"
        >
          Click to Sign
        </button>
        <button
          class="download-btn"
          (click)="openSignature()"
          *ngIf="signatureBase64"
        >
          Re-Sign
        </button>
        <button (click)="download()" class="download-btn">
          <i class="fa fa-download" aria-hidden="true"></i>
        </button>
        <button (click)="submit()" class="download-btn">Submit</button>
      </div>
    </div>
    <div class="pdf-container">
      <ng-container *ngIf="pdfUrl; else loading">
        <iframe
          [src]="pdfUrl"
          width="100%"
          height="100%"
          style="border: none;"
        ></iframe>
      </ng-container>
      <ng-template #loading>
        <p class="text-center pt-50">Please wait, preparing your PDF...</p>
      </ng-template>
      <div
        class="sign-overlay-actions d-flex justify-content-center gap-2 mt-4"
      >
        <button
          class="sign-overlay-btn"
          *ngIf="!signatureBase64"
          (click)="!openSignature()"
        >
          👉 Click to Sign
        </button>

        <button class="sign-overlay-btn" *ngIf="signatureBase64">
          Re-Sign
        </button>
        <button class="sign-overlay-btn" *ngIf="signatureBase64">Submit</button>
      </div>
    </div>
  `,
  styles: [
    `
      .sign-overlay-actions {
        position: absolute;
        bottom: 2%;
        left: 0;
        right: 0;
        display: flex;
        justify-content: center;
        gap: 8px !important;
      }
      .sign-overlay-btn {
        position: static;
        bottom: 2%;
        background: rgb(0 0 0 / 0.6);
        color: #fff;
        padding: 8px 12px;
        border-radius: 4px;
        cursor: pointer;
      }
      .dialog-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background-color: #1f1f1f;
        color: #fff;
        padding: 10px;
      }
      .back-btn,
      .download-btn {
        padding: 12px;
        border-radius: 4px;
        color: #343c6a;
        background-color: #dadef3;
        border: 0;
        outline: 0;
        font-size: 14px;
        display: flex;
        align-items: center;
        cursor: pointer;
        box-shadow: none;
        transition: background-color 0.2s;
      }
      .pdf-container {
        height: calc(100vh - 50px);
        background: #444;
      }
      .actions {
        display: flex;
        gap: 8px;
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
    const page1 = pages[0];
    const page2 = pages[1];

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
      page1.drawText('Signed at:', {
        x: 500,
        y: 253,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page1.drawText(this.signDate ?? '', {
        x: 500,
        y: 245,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await addImage(this.signatureBase64, 325, 230, page1);

      page2.drawText('Signed at:', {
        x: 450,
        y: 170,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      page2.drawText(this.signDate ?? '', {
        x: 450,
        y: 160,
        size: 7,
        font,
        color: rgb(0, 0, 1),
      });
      await addImage(this.signatureBase64, 325, 150, page2);
    }

    const savedPdf = await pdfDoc.save();
    const blob = new Blob([savedPdf], { type: 'application/pdf' });

    this.blobUrl = URL.createObjectURL(blob);
    this.pdfUrl = this.sanitizeUrl(this.blobUrl);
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
