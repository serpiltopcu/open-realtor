// pdf.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  DocumentTypeKeyModel,
  FileWithType,
} from '@open-realtor/open-realtor/offers/data-access/src';
import { PDFDocument } from 'pdf-lib';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PdfHelperService {
  offerPdfPath = 'assets/forms/real-estate-purchase.pdf';
  buyerAggrementPdfPath = 'assets/forms/buyer-aggrement.pdf';
  licenseConsumerPdfPath = 'assets/forms/ma-real-estate-license-consumer.pdf';

  constructor(private http: HttpClient) {}

  async mergePDFs(isFirstOffer: boolean) {
    const mergedPdf = await PDFDocument.create();

    if (isFirstOffer) {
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

  async getPdfBytes(pdfPath: string) {
    return await firstValueFrom(
      this.http.get(pdfPath, {
        responseType: 'arraybuffer',
      })
    );
  }

  download(blobUrl: string) {
    if (!blobUrl) return;
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `opentrue-doc-${new Date().getTime()}.pdf`;
    link.click();
  }

  async preparePartsForSubmit(
    pdfName: string,
    bytes: Uint8Array,
    type:string
  ): Promise<FileWithType[]> {
    const src = await PDFDocument.load(bytes);
    const totalPages = src.getPageCount();
    let pendingFiles: FileWithType[] = [];
    // If small PDF, just submit one file
    if (totalPages <= 3) {
      pendingFiles = [
        {
          FileData: new File(
            [new Blob([bytes], { type: 'application/pdf' })],
            pdfName + '.pdf',
            { type: 'application/pdf' }
          ),
          Type: type,
        },
      ];
      return pendingFiles;
    }

    // Split PDF Logic (0-3,5 -> First Part; Rest -> Second Part)
    // Note: Original logic had idx1 = [0,1,2,3,5]. Why skip 4? Keeping logic as provided.
    const idx1 = [0, 1, 2, 3, 5];
    const idx2 = Array.from({ length: totalPages - 5 }, (_, i) => i + 5);

    const [p1, p2] = await Promise.all([
      PDFDocument.create(),
      PDFDocument.create(),
    ]);

    const pages1 = await p1.copyPages(src, idx1);
    pages1.forEach((pg) => p1.addPage(pg));

    const pages2 = await p2.copyPages(src, idx2);
    pages2.forEach((pg) => p2.addPage(pg));

    const [b1, b2] = await Promise.all([
      p1.save({ updateFieldAppearances: false }),
      p2.save({ updateFieldAppearances: false }),
    ]);

    pendingFiles = [
      {
        FileData: new File(
          [new Blob([b1], { type: 'application/pdf' })],
          pdfName + 'ma-document.pdf',
          { type: 'application/pdf' }
        ),
        Type: DocumentTypeKeyModel.MADocument,
      },
      {
        FileData: new File(
          [new Blob([b2], { type: 'application/pdf' })],
          pdfName + '.pdf',
          { type: 'application/pdf' }
        ),
        Type: type,
      },
    ];

    return pendingFiles;
  }

  getDatetime(): string {
    return new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }
}
