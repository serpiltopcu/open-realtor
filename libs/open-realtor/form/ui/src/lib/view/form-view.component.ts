import { AfterViewInit, Component, ElementRef, EventEmitter, Inject, numberAttribute, OnInit, Output, ViewChild } from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { OfferRequestModel } from '@open-realtor/open-realtor/form/data-access/src';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PDFDocument, PDFImage, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { formatCurrency } from '@angular/common';
import fontkit from '@pdf-lib/fontkit';

@Component({
  selector: 'app-form-view',
  template: `
    <div class="dialog-header">
      <button (click)="close()" class="back-btn">← Back to Form</button>
      <span class="title">OpenRealtor3</span>
      <div class="actions">
    <button (click)="download()" class="download-btn">
      <i class="fa fa-download" aria-hidden="true"></i>
    </button>
    <button (click)="submit()" class="download-btn">Submit</button>
  </div>
    </div>

    <div class="pdf-container">
      <ng-container *ngIf="pdfUrl; else loading">
        <iframe [src]="pdfUrl" width="100%" height="100%" style="border: none;"></iframe>
      </ng-container>
      <ng-template #loading><p class="text-center pt-50">PDF hazırlanıyor...</p></ng-template>
    </div>
  `,
  styles: [`
   .dialog-header{display:flex;justify-content:space-between;align-items:center;background-color:#1f1f1f;color:#fff;padding:10px}.back-btn,.download-btn{padding:12px;border-radius:4px;color:#343c6a;background-color:#dadef3;border:0;outline:0;font-size:14px;display:flex;align-items:center;cursor:pointer;box-shadow:none;transition:background-color .2s}.pdf-container{height:calc(100vh - 50px);background:#444}.actions{display:flex;gap:8px}
  `]

})

export class FormViewComponent implements OnInit {
  @ViewChild('pdfContent', { static: false }) pdfContent: any;

  pdfUrl?: SafeResourceUrl;
  blobUrl!: string;
  nullData: string = 'N/A';
  owner: string = "Owner(s) of Record";

  constructor(
    @Inject(DIALOG_DATA) public data: OfferRequestModel,
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    public dialog: Dialog,
    public dialogRef: DialogRef
  ) { }

  async ngOnInit() {
    console.log('FormViewComponent initialized with data:', this.data);
    const filledPdf = await this.fillForm();
    const blob = new Blob([filledPdf], { type: 'application/pdf' });
    this.blobUrl = URL.createObjectURL(blob);

    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.blobUrl);

  }



  async fillForm(signatureDataUrl?: string): Promise<Uint8Array> {

    const pdfBytes = await firstValueFrom(this.http.get('assets/forms/real-estate-purchase.pdf', { responseType: 'arraybuffer' }));
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);
    const fontBytes = await fetch('/assets/fonts/OpenSans-Regular.ttf').then(res => res.arrayBuffer());

    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();
    const page1 = pages[0];
    const page2 = pages[1];

    page1.drawText(this.owner, { x: 120, y: 723, size: 12, font });
    page1.drawText(new Date().toLocaleDateString(), { x: 480, y: 723, size: 12, font });
    page1.drawText(this.data.PropertyAddress.slice(10) + '...', { x: 75, y: 702, size: 10, font });
    if (this.data.Buyer.WillBuyWithSomeoneElse) {
      page1.drawText(this.data.Buyer.FullName + ' & ' + this.data.CoBuyer.FullName, { x: 430, y: 702, size: 10, font });
    } else {
      page1.drawText(this.data.Buyer.FullName, { x: 430, y: 702, size: 10, font });
    }

    page1.drawText('(represent ourself)', { x: 430, y: 690, size: 10, font });
    page1.drawText(this.data.PropertyAddress, { x: 320, y: 675, size: 10, font });
    page1.drawText(this.data.PurchasePrice, { x: 180, y: 582, size: 12, font });
    page1.drawText(this.data.InitialDeposit, { x: 99, y: 568, size: 12, font });
    page1.drawText(this.data.AdditionalDeposit, { x: 99, y: 555, size: 12, font });
    page1.drawText(this.data.PurchasePrice, { x: 99, y: 490, size: 12, font });
    page1.drawText(formatCurrency(this.calculateToBePaidAmount(), 'en-US', '$', 'USD', '1.0-0'), { x: 99, y: 530, size: 12, font });

    page1.drawText(this.data.OfferValidityDate, { x: 185, y: 478, size: 10, font });
    page1.drawText(this.data.OfferValidityTime, { x: 300, y: 478, size: 11, font });
    page1.drawText(this.data.PSSignDate, { x: 270, y: 438, size: 11, font });
    page1.drawText(this.data.ClosingDate, { x: 220, y: 400, size: 11, font });
    page1.drawText("Listing Brokerage", { x: 150, y: 345, size: 11, font });

    const addImage = async (imageUrl: string, x: number, y: number, pdfPage: PDFPage) => {
      if (imageUrl) {
        pdfPage.drawImage(await this.embedPhoto(imageUrl, pdfDoc), { x, y, width: 100, height: 40 });
      }
    }

    if (this.data.Buyer.SignatureImage.length > 0) {
      page1.drawText('Signed at:', { x: 150, y: 218, size: 8, font, color: rgb(0, 0, 1) });
      page1.drawText(this.getDateString(this.data.Buyer.SignedAt), { x: 150, y: 208, size: 8, font, color: rgb(0, 0, 1) });
      await addImage(this.data.Buyer.SignatureImage, 80, 208, page1);
    }

    if (this.data.CoBuyer.SignatureImage.length > 0) {
      page1.drawText('Signed at:', { x: 500, y: 218, size: 8, font, color: rgb(0, 0, 1) });
      page1.drawText(this.getDateString(this.data.CoBuyer.SignedAt), { x: 500, y: 208, size: 8, font, color: rgb(0, 0, 1) });
      await addImage(this.data.CoBuyer.SignatureImage, 420, 208, page1);

    }

    page1.drawText(this.data.Buyer.FullName, { x: 120, y: 193, size: 12, font });
    page1.drawText(this.data.Buyer.Address, { x: 120, y: 177, size: 10, font });

    if (this.data.Buyer.WillBuyWithSomeoneElse) {

      page1.drawText(this.data.CoBuyer.FullName, { x: 460, y: 193, size: 12, font });
      page1.drawText(this.data.CoBuyer.Address, { x: 400, y: 177, size: 10, font });
    }


    page1.drawText(this.data.Buyer.PhoneNumber, { x: 120, y: 163, size: 10, font });
    page1.drawText(this.data.CoBuyer.PhoneNumber, { x: 400, y: 163, size: 10, font });

    const checkBox = (x: number, y: number) => {
      page2.drawText('X', { x, y, size: 14, font, color: rgb(0, 0, 0) });
    };



    if (this.data.Buyer.SignatureImage.length > 0) {

      page2.drawText('Signed at:', { x: 180, y: 185, size: 8, font, color: rgb(0, 0, 1) });
      page2.drawText(this.getDateString(this.data.Buyer.SignedAt), { x: 180, y: 175, size: 8, font, color: rgb(0, 0, 1) });
      await addImage(this.data.Buyer.SignatureImage, 140, 175, page2);
    }
    if (this.data.CoBuyer.SignatureImage.length > 0) {
      page2.drawText('Signed at:', { x: 500, y: 185, size: 8, font, color: rgb(0, 0, 1) });
      page2.drawText(this.getDateString(this.data.CoBuyer.SignedAt), { x: 500, y: 175, size: 8, font, color: rgb(0, 0, 1) });
      await addImage(this.data.CoBuyer.SignatureImage, 140, 175, page2);
    }

    page2.drawText(this.data.Buyer.FullName, { x: 70, y: 175, size: 12, font });
    page2.drawText(this.data.CoBuyer.FullName, { x: 395, y: 175, size: 12, font });

    var mortgage = this.data.ContingencyList.Mortgage;
    if (this.data.ContingencyList.Mortgage.IsSelect)
      checkBox(67, 720);

    page2.drawText('mortgageAmount', { x: 280, y: 685, size: 12, font });
    page2.drawText(this.getDateString(mortgage.FromDate), { x: 220, y: 657, size: 12, font });
    page2.drawText(this.getDateString(mortgage.ToDate), { x: 465, y: 570, size: 12, font });

    var inspection = this.data.ContingencyList.Inspection;
    if (inspection.IsSelect)
      checkBox(67, 545);

    page2.drawText(this.getDateString(inspection.FromDate), { x: 280, y: 511, size: 12, font });

    var pest = this.data.ContingencyList.Pest;
    if (pest.IsSelect) checkBox(67, 430);

    page2.drawText(this.getDateString(pest.FromDate), { x: 280, y: 393, size: 12, font });

    var radon = this.data.ContingencyList.Radon;
    if (radon.IsSelect) checkBox(67, 313);

    page2.drawText(this.getDateString(radon.FromDate), { x: 280, y: 275, size: 12, font });


    if (signatureDataUrl) {
      const signatureImageBytes = await fetch(signatureDataUrl).then(res => res.arrayBuffer());
      const signatureImage = await pdfDoc.embedPng(signatureImageBytes);
      // page.drawImage(signatureImage, {
      //     x: 120,
      //     y: 480,
      //     width: 100,
      //     height: 40,
      // });
    }



    return await pdfDoc.save();
  }

  async embedPhoto(url: string, pdfDoc: PDFDocument): Promise<PDFImage> {
    if (url) {
      const signatureImageBytes = await fetch(url).then(res => res.arrayBuffer());
      return await pdfDoc.embedPng(signatureImageBytes);
    }
    return pdfDoc.embedPng(''); // Return an empty image if no URL is provided
  }

  getDateString(date: Date | null): string {
    if (!date) return this.nullData;
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return date.toLocaleDateString('en-US', options);
  }

  async generatePreview() {
    const filledPdf = await this.fillForm();
    const blob = new Blob([filledPdf], { type: 'application/pdf' });
    this.pdfUrl = URL.createObjectURL(blob);
  }

  calculateToBePaidAmount(): number {
    const purchasePrice = Number(this.data.PurchasePrice.replace('$', '').replace(',', '')) || 0;
    const initialDeposit = Number(this.data.InitialDeposit.replace('$', '').replace(',', '')) || 0;
    const additionalDeposit = numberAttribute(this.data.AdditionalDeposit.replace('$', '').replace(',', '')) || 0;
    return purchasePrice - initialDeposit - additionalDeposit;
  }

  download() {
    const link = document.createElement('a');
    link.href = this.blobUrl;
    link.download = 'offer.pdf';
    link.click();
  }

  close() {
    this.dialogRef.close(true)
  }

  submit(): void {
    this.dialogRef.close('submit');
  }

}


