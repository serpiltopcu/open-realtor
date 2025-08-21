import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PdfViewComponent } from './pdf-view.component';
import { PdfCoBuyerViewComponent } from './pdf-cobuyer-view.component';
import { PdfAdminViewComponent } from './pdf-admin-view.component';

@NgModule({
  imports: [CommonModule],
  exports: [PdfViewComponent, PdfCoBuyerViewComponent, PdfAdminViewComponent],
  declarations: [PdfViewComponent, PdfCoBuyerViewComponent, PdfAdminViewComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class OfferPdfViewModule { }
