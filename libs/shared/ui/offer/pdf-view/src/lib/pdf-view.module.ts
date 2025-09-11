import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PdfViewComponent } from './pdf-view.component';
import { PdfCoBuyerViewComponent } from './pdf-cobuyer-view.component';
import { PdfOnlyViewComponent } from './pdf-only-view.component';

@NgModule({
  imports: [CommonModule],
  exports: [PdfViewComponent, PdfCoBuyerViewComponent, PdfOnlyViewComponent],
  declarations: [PdfViewComponent, PdfCoBuyerViewComponent, PdfOnlyViewComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class OfferPdfViewModule { }
