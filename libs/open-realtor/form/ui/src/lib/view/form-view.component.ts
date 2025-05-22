import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { SignatureComponent } from '../signature/signature.component';
import { OfferRequestModel } from '@open-realtor/open-realtor/form/data-access/src';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';


@Component({
    selector: 'app-form-view',
    template: `
    <div class="dialog-header">
      <button (click)="close()" class="back-btn">← Back to Form</button>
      <span class="title">OpenRealtor3</span>
      <button (click)="download()" class="download-btn"><i class="fa fa-download" aria-hidden="true"></i></button>
    </div>

    <div class="pdf-container">
      <ng-container *ngIf="pdfUrl; else loading">
        <iframe [src]="pdfUrl" width="100%" height="100%" style="border: none;"></iframe>
      </ng-container>
      <ng-template #loading><p class="text-center pt-50">PDF hazırlanıyor...</p></ng-template>
    </div>
  `,
    styles: [`
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: #1f1f1f;
      color: white;
      padding: 10px;
    }

    .back-btn, .download-btn {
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
    transition: background-color .2s;
    }

    .pdf-container {
      height: calc(100vh - 50px);
      background: #444;
    }
  `]

})

export class FormViewComponent implements OnInit {
    @ViewChild('pdfContent', { static: false }) pdfContent: any;
    signatureDataUrl: string | null = null;
    signatureDate?: string = '';
    pdfUrl?: SafeResourceUrl;
    blobUrl!: string;
    offerModel = {
        owner: "Owner(s) of Record",
        propertyAddress: "Dumlupinar mah ceipme sok no:24",
        buyerName: "Serpil Bosnali",
        coBuyerName: "",
        propertyFullAddress: "Dumlupnar mah cesme sok no:24, natick, 01760MA",
        purchasePrice: "$purchasePrice",
        initialDeposit: "$initialDeposit",
        additionalDeposit: "$200000",
        atDeedDeposit: "$atDeedDeposit",
        otherDeposit: "$222222",
        offerTime: "05:00 PM",
        offerExpirationDate: "2025-04-24",
        purchaseAndSaleDate: "2025-05-01",
        closingTime: "12:00 PM",
        closingDate: "2025-06-11",
        escrowAgent: "Listing Brokerage",
        addendumNumber: 1,
        buyerAddress: "Dumlupinar mah cepme sok no:24 kat:13",
        buyerPhone: "(222) 222-2222",
        buyerSignedAt: "2025-04-13T15:36:28",
        acceptedDate: "2025-04-14",
        sellerSignatureName: "John Doe",
        sellerPrintedName: "John Doe",
        sellerPhone: "(333) 333-3333",
        mortgageAmount: 2222222,
        mortgageRate: "N/A",
        mortgageDeadline: "2025-04-30",
        mortgageApplicationDeadline: "2025-04-25",
        inspectionDate: "N/A",
        pestInspectionDate: "N/A",
        radonInspectionDate: "N/A",
        mortgageContingency: true,
        inspectionContingency: true,
        radonContingency: true,
        pestContingency: false,
        leadPaintContingency: false,

    };

    constructor(
        @Inject(DIALOG_DATA) public data: OfferRequestModel,
        private http: HttpClient,
        private sanitizer: DomSanitizer,
        public dialog: Dialog,
        public dialogRef: DialogRef
    ) { }

    async ngOnInit() {
        const filledPdf = await this.fillForm(this.offerModel);
        const blob = new Blob([filledPdf], { type: 'application/pdf' });
            this.blobUrl = URL.createObjectURL(blob);

        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.blobUrl);

    }

    openSignature() {
        const dialogRef = this.dialog.open(SignatureComponent, {
            width: '1000px',
            disableClose: true
        });

        dialogRef.closed.subscribe(result => {
            this.signatureDataUrl = result as string | null;
            this.signatureDate = new Date().toLocaleString();
        });
    }


    async fillForm(formData: any, signatureDataUrl?: string): Promise<Uint8Array> {

        const pdfBytes = await firstValueFrom(this.http.get('assets/forms/real-estate-purchase.pdf', { responseType: 'arraybuffer' }));
        const pdfDoc = await PDFDocument.load(pdfBytes);

        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

        const pages = pdfDoc.getPages();
        const page1 = pages[0];
        const page2 = pages[1];

        page1.drawText(formData.owner, { x: 120, y: 723, size: 12, font });
        page1.drawText(new Date().toLocaleDateString(), { x: 480, y: 723, size: 12, font });
        page1.drawText(formData.propertyFullAddress, { x: 420, y: 700, size: 10, font });
        page1.drawText(formData.purchasePrice, { x: 180, y: 582, size: 12, font });
        page1.drawText(formData.initialDeposit, { x: 99, y: 568, size: 12, font });
        page1.drawText(formData.additionalDeposit, { x: 99, y: 555, size: 12, font });
        page1.drawText(formData.offerTime, { x: 185, y: 478, size: 10, font });
        page1.drawText(formData.additionalDeposit, { x: 120, y: 530, size: 12, font });

        page1.drawText(formData.buyerName, { x: 120, y: 210, size: 12, font });
        page1.drawText(formData.coBuyerName, { x: 300, y: 210, size: 12, font });


        page1.drawText(new Date().toLocaleDateString(), { x: 120, y: 150, size: 12, font });

        const checkBox = (x: number, y: number) => {
            page2.drawText('X', { x, y, size: 14, font, color: rgb(0, 0, 0) });
        };

        if (formData.mortgageContingency) checkBox(67, 720);
        if (formData.inspectionContingency) checkBox(67, 545);
        if (formData.radonContingency) checkBox(67, 430);
        if (formData.pestContingency) checkBox(67, 52);
        if (formData.leadPaintContingency) checkBox(67, 35);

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

    async generatePreview() {
        const filledPdf = await this.fillForm(this.offerModel);
        const blob = new Blob([filledPdf], { type: 'application/pdf' });
        this.pdfUrl = URL.createObjectURL(blob);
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
}


