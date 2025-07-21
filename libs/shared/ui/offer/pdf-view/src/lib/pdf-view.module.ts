import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PdfViewComponent } from './pdf-view.component';

@NgModule({
  imports: [CommonModule],
    exports: [PdfViewComponent],
  declarations: [PdfViewComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class OfferPdfViewModule {}
