import { Component, EventEmitter, Inject, OnInit, Output, ViewChild } from '@angular/core';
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
      <button (click)="close()" class="back-btn">← Back to List</button>
      <span class="title">Opentrue</span>
      <div class="actions">
        <button (click)="download()" class="download-btn"><i class="fa fa-download"></i></button>
      </div>
    </div>
    <div class="pdf-container">
      <ng-container *ngIf="pdfUrl; else loading">
        <iframe [src]="pdfUrl" width="100%" height="100%" style="border: none;"></iframe>
      </ng-container>
      <ng-template #loading>
        <p class="text-center pt-50">Please wait, preparing your PDF...</p>
      </ng-template>
    </div>
  `,
  styles: [`.sign-overlay-btn{position:absolute;bottom:2%;background:rgb(0 0 0 / .6);color:#fff;padding:8px 12px;border-radius:4px;cursor:pointer}.dialog-header{display:flex;justify-content:space-between;align-items:center;background-color:#1f1f1f;color:#fff;padding:10px}.back-btn,.download-btn{padding:12px;border-radius:4px;color:#343c6a;background-color:#dadef3;border:0;outline:0;font-size:14px;display:flex;align-items:center;cursor:pointer;box-shadow:none;transition:background-color .2s}.pdf-container{height:calc(100vh - 50px);background:#444}.actions{display:flex;gap:8px}`]
})
export class PdfAdminViewComponent implements OnInit {
  @ViewChild('pdfContent', { static: false }) pdfContent: any;
  @Output() pdfBase64 = new EventEmitter<string>();

  pdfUrl?: SafeResourceUrl;
  blobUrl!: string;
  signatureBase64?: string;
  signDate?: string;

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
    const pdfBytes = Uint8Array.from(atob(this.data), c => c.charCodeAt(0));
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch('/assets/fonts/OpenSans-Regular.ttf').then(res => res.arrayBuffer());
    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();
    const page1 = pages[0];
    const page2 = pages[1];


    const savedPdf = await pdfDoc.save();
    const blob = new Blob([savedPdf], { type: 'application/pdf' });

    this.blobUrl = URL.createObjectURL(blob);
    this.pdfUrl = this.sanitizeUrl(this.blobUrl);

  }

  sanitizeUrl(blobUrl: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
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
