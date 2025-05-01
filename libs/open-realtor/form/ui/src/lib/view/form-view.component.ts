import { AfterViewInit, Component, ElementRef, Inject, ViewChild } from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { SignatureComponent } from '../signature/signature.component';
import { OfferRequestModel } from '@open-realtor/open-realtor/form/data-access/src';

@Component({
    selector: 'app-form-view',
    templateUrl: './form-view.component.html',
    styles: [
        ` .offer-form  {
      max-width: 800px;
      margin: 40px auto;
      padding: 30px;
      background: #fefefe;
      border: 1px solid #ccc;
      font-size:16px;
      font-family: 'Arial', sans-serif;
    }
      .div-part{
      display: flex;}
      .offer-form p{
      margin:0;
      }
      .signature-row {
  display: flex;
  justify-content: space-between;
  gap: 40px;
}
.signature-date{font-size: 10px;}
.signature-date span{color: blue;}
.signature-name{font-size: 14px; font-weight: bold;}
.signature-img{height: 30px;}
.signature-part {display: flex !important; align-items: flex-end; gap: 10px;}

      .offer-form .underline{
      min-width: 240px; border-bottom: 1px solid #000; display: inline-block;padding-bottom: 2px;
      }
    
      .offer-form .col-6{
      display: inline-table;
  }

      .form-title{
      background-color: black;
    color: white;
    }
    
    .offer-section, .signature-section {
  max-width: 800px;
  margin: 30px auto;
  padding: 20px;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-family: 'Arial', sans-serif;
}

.offer-section p,
.signature-section p {
  margin: 10px 0;
  line-height: 1.5;
}
`
    ]
})

export class FormViewComponent {
    @ViewChild('pdfContent', { static: false }) pdfContent: any;
    signatureImage: string | null = null;
    signatureDate?: string = '';

    offerModel = {
        owner: "Owner(s) of Record",
        propertyAddress: "Dumlupınar mah çepme sok no:24",
        date: "2025-04-12",
        agentName: "Serpil Bosnalı",
        propertyFullAddress: "Dumlupınar mah çepme sok no:24, natick, 01760MA",
        purchasePrice: 2222222,
        initialDeposit: 100000,
        additionalDeposit: 200000,
        atDeedDeposit: 1000000,
        otherDeposit: 222222,
        offerTime: "05:00 PM",
        offerExpirationDate: "2025-04-24",
        purchaseAndSaleDate: "2025-05-01",
        closingTime: "12:00 PM",
        closingDate: "2025-06-11",
        escrowAgent: "Listing Brokerage",
        addendumNumber: 1,
        buyerName: "Serpil Bosnalı",
        buyerAddress: "Dumlupınar mah çepme sok no:24 kat:13",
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
        radonInspectionDate: "N/A"
    };


    constructor(
        @Inject(DIALOG_DATA) public data: OfferRequestModel,
        public dialog: Dialog,
        public dialogRef: DialogRef
    ) { }



    openSignature() {
        const dialogRef = this.dialog.open(SignatureComponent, {
            width: '1000px',
            disableClose: true
        });

        dialogRef.closed.subscribe(result => {
            this.signatureImage = result as string | null;
            this.signatureDate = new Date().toLocaleString();
        });
    }



    generatePDF() {
        const element = document.getElementById('pdf-content'); // PDF'e çevrilecek HTML alanı

        if (!element) {
            console.error('Element bulunamadı!');
            return;
        }

        html2canvas(element, { scale: 2, useCORS: true, imageTimeout: 15000 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png'); // Sayfanın base64 PNG verisini al

            const pdf = new jsPDF('p', 'mm', 'a4');

            const margin = 10; // Kenar boşluğu
            const pageWidth = 210 - 2 * margin; // Sayfa genişliği
            const pageHeight = 297 - 2 * margin; // Sayfa yüksekliği

            const imgWidth = pageWidth;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = margin;

            pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight); // İlk sayfa
            heightLeft -= pageHeight;

            while (heightLeft > 0) {
                position = margin - heightLeft;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            pdf.save('document.pdf'); // PDF dosyasını indir
        }).catch(error => {
            console.error('PDF oluşturulurken hata oluştu:', error);
        });
    }
}


