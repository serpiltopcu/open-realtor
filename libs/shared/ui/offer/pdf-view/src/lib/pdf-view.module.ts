import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PdfViewComponent } from './pdf-view.component';
import { PdfCoBuyerViewComponent } from './pdf-cobuyer-view.component';

@NgModule({
  imports: [CommonModule],
  exports: [PdfViewComponent, PdfCoBuyerViewComponent],
  declarations: [PdfViewComponent, PdfCoBuyerViewComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class OfferPdfViewModule { }
