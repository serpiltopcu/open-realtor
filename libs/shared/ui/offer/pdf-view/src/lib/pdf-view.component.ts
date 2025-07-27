import { AfterViewInit, Component, ElementRef, EventEmitter, Inject, numberAttribute, OnInit, Output, ViewChild } from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { OfferDataForViewModel, OfferRequestModel } from '@open-realtor/form/data-access';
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
    <div class="dialog-header">
      <button (click)="close()" class="back-btn">← Back to Form</button>
      <span class="title">OpenRealtor3</span>
      <div class="actions">
                                 <button class="download-btn" (click)="openSignature()" >Sign</button>
    <button (click)="download()" class="download-btn">
      <i class="fa fa-download" aria-hidden="true"></i>
    </button>
    <button (click)="submit()" [disabled]="this.signatureBase64!=null" class="download-btn">Submit</button>
  </div>
    </div>

    <div class="pdf-container">
      <ng-container *ngIf="pdfUrl; else loading">
        <iframe  [src]="pdfUrl" width="100%" height="100%" style="border: none;"></iframe>
      </ng-container>
      <ng-template #loading><p class="text-center pt-50">PDF hazırlanıyor...</p></ng-template>
     
   <div class="d-flex justify-content-center align-items-center mt-4">
                           <button class="sign-overlay-btn" (click)="openSignature()" >Sign</button>
                        </div>
    </div>
  `,
  styles: [`.sign-overlay-btn {
  position: absolute;
bottom: 2%;
  background: rgba(0,0,0,0.6);
  color: white;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
}   .dialog-header{display:flex;justify-content:space-between;align-items:center;background-color:#1f1f1f;color:#fff;padding:10px}.back-btn,.download-btn{padding:12px;border-radius:4px;color:#343c6a;background-color:#dadef3;border:0;outline:0;font-size:14px;display:flex;align-items:center;cursor:pointer;box-shadow:none;transition:background-color .2s}.pdf-container{height:calc(100vh - 50px);background:#444}.actions{display:flex;gap:8px}
  `]

})

export class PdfViewComponent implements OnInit {
  @ViewChild('pdfContent', { static: false }) pdfContent: any;

  pdfUrl?: SafeResourceUrl;
  blobUrl!: string;
  noData: string = 'N/A';
  owner: string = "Owner(s) of Record";
  signatureBase64?: string;
  signDate?: string;

  constructor(
    @Inject(DIALOG_DATA) public data: OfferDataForViewModel,
    private http: HttpClient,
    private alertService: AlertService,
    private sanitizer: DomSanitizer,
    public dialogService: DialogService,
    public dialog: Dialog,
    public dialogRef: DialogRef
  ) { }

  async ngOnInit() {
    console.log('FormViewComponent initialized with data:', this.data);
    await this.initPdf();
  }

  async initPdf() {
    const filledPdf = await this.fillForm();
    const blob = new Blob([filledPdf], { type: 'application/pdf' });
    this.blobUrl = URL.createObjectURL(blob);

    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      this.blobUrl + '#toolbar=0&navpanes=0&scrollbar=0'
    );
  }

  async fillForm(): Promise<Uint8Array> {

    const pdfBytes = await firstValueFrom(this.http.get('assets/forms/real-estate-purchase.pdf', { responseType: 'arraybuffer' }));
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);
    const fontBytes = await fetch('/assets/fonts/OpenSans-Regular.ttf').then(res => res.arrayBuffer());

    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();
    const page1 = pages[0];
    const page2 = pages[1];

    page1.drawText(this.owner, { x: 120, y: 718, size: 10, font });
    page1.drawText(new Date().toLocaleDateString(), { x: 480, y: 715, size: 11, font });
    page1.drawText(this.data.PropertyAddress, { x: 70, y: 700, size: 9, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page1.drawText(this.data.Buyer.FullName + ' & ' + this.data.CoBuyer?.FullName, { x: 425, y: 700, size: 9, font });
    } else {
      page1.drawText(this.data.Buyer?.FullName ?? '', { x: 425, y: 700, size: 10, font });
    }

    if (this.data.PayOptionTypeKey === 'Cash') {
      page1.drawText('X', { x: 370, y: 555, size: 13, font, color: rgb(0, 0, 0) });
    }
    else {
      page1.drawText('X', { x: 370, y: 570, size: 13, font, color: rgb(0, 0, 0) });
    }

    page1.drawText('(represent ourself)', { x: 425, y: 690, size: 10, font });
    page1.drawText(this.data.PropertyAddress, { x: 230, y: 667, size: 10, font });
    page1.drawText(formatCurrency(this.data.PurchasePrice, 'en-US', '', 'USD', '1.0-0'), { x: 115, y: 571, size: 10, font });
    page1.drawText(formatCurrency(this.data.InitialDeposit, 'en-US', '', 'USD', '1.0-0'), { x: 70, y: 556, size: 10, font });
    page1.drawText(formatCurrency(this.data.AdditionalDeposit, 'en-US', '', 'USD', '1.0-0'), { x: 70, y: 540, size: 10, font });
    page1.drawText(formatCurrency(this.data.PurchasePrice, 'en-US', '', 'USD', '1.0-0'), { x: 70, y: 478, size: 10, font });
    page1.drawText(formatCurrency(this.calculateToBePaidAmount(), 'en-US', '', 'USD', '1.0-0'), { x: 70, y: 523, size: 10, font });

    page1.drawText(this.data.OfferValidityTime, { x: 135, y: 468, size: 10, font });
    page1.drawText(new Date(this.data.OfferValidityDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), { x: 300, y: 468, size: 10, font });
    page1.drawText(new Date(this.data.OfferValidityDate).getFullYear().toString().slice(2), { x: 410, y: 468, size: 10, font });
    page1.drawText(new Date(this.data.PSSignDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), { x: 280, y: 435, size: 10, font });
    page1.drawText(new Date(this.data.PSSignDate).getFullYear().toString().slice(2), { x: 390, y: 435, size: 10, font });
    page1.drawText(new Date(this.data.ClosingDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), { x: 480, y: 403, size: 10, font });
    page1.drawText(new Date(this.data.ClosingDate).getFullYear().toString().slice(2), { x: 555, y: 403, size: 10, font });

    page1.drawText("Listing Brokerage", { x: 150, y: 371, size: 10, font });

    if (this.data.EscalationClause != null && this.data.EscalationClause.IsSelect) {
      page1.drawText("Buyer agrees to pay " + formatCurrency(this.data.EscalationClause.IncrementAmount, 'en-US', '$', 'USD', '1.0-0') + " more than any bona fide competing offer, not to exceed " + formatCurrency(this.data.EscalationClause.MaximumOfferPrice, 'en-US', '$', 'USD', '1.0-0') + ". Seller must provide a copy of the competing offer.", { x: 33, y: 293, size: 8, font });
      page1.drawText("If no competing offer exists, the purchase price remains " + formatCurrency(this.data.PurchasePrice, 'en-US', '$', 'USD', '1.0-0') + ".", { x: 33, y: 278, size: 8, font });
    }

    const addImage = async (imageUrl: string, x: number, y: number, pdfPage: PDFPage) => {
      if (imageUrl) {
        pdfPage.drawImage(await this.embedPhoto(imageUrl, pdfDoc), { x, y, width: 100, height: 40 });
      }
    }

    page1.drawText(this.data.Buyer?.FullName ?? '', { x: 50, y: 235, size: 7, font });
    page1.drawText(this.data.Buyer?.Address ?? '', { x: 20, y: 223, size: 10, font });

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page1.drawText(this.data.CoBuyer?.FullName ?? '', { x: 340, y: 235, size: 7, font });
      page1.drawText(this.data.CoBuyer?.Address ?? '', { x: 310, y: 223, size: 10, font });
      page1.drawText('-', { x: 515, y: 222, size: 9, font });
      page1.drawText(this.data.CoBuyer?.PhoneNumber ?? '', { x: 520, y: 222, size: 9, font });
    }

    page1.drawText(this.data.Buyer?.PhoneNumber ?? '', { x: 450, y: 222, size: 9, font });

    const checkBox = (x: number, y: number) => {
      page2.drawText('X', { x, y, size: 13, font, color: rgb(0, 0, 0) });
    };

    if (this.signatureBase64) {
      console.log("signature", this.signatureBase64)
      page1.drawText('Signed at:', { x: 217, y: 253, size: 7, font, color: rgb(0, 0, 1) });
      page1.drawText(this.signDate ?? '', { x: 217, y: 245, size: 7, font, color: rgb(0, 0, 1) });
      await addImage(this.signatureBase64 ?? '', 80, 230, page1);

      page2.drawText('Signed at:', { x: 210, y: 170, size: 7, font, color: rgb(0, 0, 1) });
      page2.drawText(this.signDate ?? new Date().toLocaleString(), { x: 210, y: 160, size: 7, font, color: rgb(0, 0, 1) });
      await addImage(this.signatureBase64 ?? '', 120, 150, page2);
    }

    if (this.data.Buyer?.WillBuyWithSomeoneElse) {
      page2.drawText(this.data.CoBuyer?.FullName ?? '', { x: 342, y: 125, size: 10, font });
    }

    page2.drawText(this.data.Buyer?.FullName ?? '', { x: 55, y: 125, size: 10, font });

    //Mortgage
    var mortgage = this.data.ContingencyData?.Mortgage;
    if (mortgage?.IsSelect) {
      checkBox(5, 650);

      page2.drawText(this.calculateMortgageAmount(), { x: 150, y: 627, size: 10, font });
      page2.drawText(new Date(mortgage.FromDate).toLocaleDateString('en-US'), { x: 320, y: 615, size: 10, font });
      page2.drawText(new Date(mortgage.ToDate).toLocaleDateString('en-US'), { x: 295, y: 555, size: 10, font });
    } else {
      page2.drawText(this.noData, { x: 150, y: 627, size: 10, font });
      page2.drawText(this.noData, { x: 320, y: 615, size: 10, font });
      page2.drawText(this.noData, { x: 295, y: 555, size: 10, font });
    }

    //inspection
    var inspection = this.data.ContingencyData?.Inspection;
    if (inspection?.IsSelect) {
      checkBox(5, 538);
      page2.drawText(new Date(inspection.FromDate).toLocaleDateString('en-US'), { x: 370, y: 527, size: 10, font });
      page2.drawText(new Date(inspection.ToDate).toLocaleDateString('en-US'), { x: 90, y: 466, size: 10, font });

      if (inspection.IsDefectAllowance)
        page2.drawText(inspection.DefectAllowance, { x: 260, y: 490, size: 10, font });
      else
        page2.drawText(this.noData, { x: 260, y: 490, size: 10, font });
    }
    else {
      page2.drawText(this.noData, { x: 370, y: 527, size: 10, font });
      page2.drawText(this.noData, { x: 90, y: 466, size: 10, font });
      page2.drawText(this.noData, { x: 260, y: 490, size: 10, font });
    }

    //radon
    var radon = this.data.ContingencyData?.Radon;
    if (radon?.IsSelect) {
      checkBox(5, 452);
      page2.drawText(new Date(radon.FromDate).toLocaleDateString('en-US'), { x: 100, y: 393, size: 10, font });
    } else {
      page2.drawText(this.noData, { x: 100, y: 393, size: 10, font });
    }

    //pest
    var pest = this.data.ContingencyData?.Pest;
    if (pest?.IsSelect) {
      checkBox(5, 378);
      page2.drawText(new Date(pest.FromDate).toLocaleDateString('en-US'), { x: 350, y: 368, size: 10, font });
      page2.drawText(new Date(pest.ToDate).toLocaleDateString('en-US'), { x: 100, y: 318, size: 10, font });
    } else {
      page2.drawText(this.noData, { x: 350, y: 368, size: 10, font });
      page2.drawText(this.noData, { x: 100, y: 318, size: 10, font });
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
      const signatureImageBytes = await fetch(url).then(res => res.arrayBuffer());
      return await pdfDoc.embedPng(signatureImageBytes);
    }
    return pdfDoc.embedPng(''); // Return an empty image if no URL is provided
  }

  async generatePreview() {
    const filledPdf = await this.fillForm();
    const blob = new Blob([filledPdf], { type: 'application/pdf' });
    this.pdfUrl = URL.createObjectURL(blob);
  }

  calculateToBePaidAmount(): number {
    const purchasePrice = this.data.PurchasePrice || 0;
    const initialDeposit = this.data.InitialDeposit || 0;
    const additionalDeposit = numberAttribute(this.data.AdditionalDeposit) || 0;
    return purchasePrice - initialDeposit - additionalDeposit;
  }

  calculateDepositAmount(): number {
    const purchasePrice = this.data.PurchasePrice || 0;
    return purchasePrice - purchasePrice * this.data.DownPayment / 100;
  }

  calculateMortgageAmount(): string {
    const purchasePrice = this.data.PurchasePrice || 0;
    const downPayment = this.data.DownPayment || 0;
    return formatCurrency(purchasePrice * (1 - downPayment), 'en-US', '', 'USD', '1.0-0');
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
    if (!this.signatureBase64) {
      this.alertService.open({
        message: 'You are required to sign this document before proceeding.',
        type: 'warning',
      });
    }
    else {
      this.dialogRef.close('submit');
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
        hour12: true
      });
      await this.initPdf();
    })
  }

}


