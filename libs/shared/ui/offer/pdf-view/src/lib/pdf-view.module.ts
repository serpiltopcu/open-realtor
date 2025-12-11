import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PdfViewComponent } from './pdf-view.component';
import { PdfCoBuyerViewComponent } from './pdf-cobuyer-view.component';
import { PdfOnlyViewComponent } from './pdf-only-view.component';
import { RouterModule, Routes } from '@angular/router';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner/src';

const routes: Routes = [
  { path: '', component: PdfViewComponent } 
];

@NgModule({
  imports: [CommonModule,
    DashboardSpinnerModule,
    RouterModule.forChild(routes)
  ],
  exports: [PdfViewComponent, PdfCoBuyerViewComponent, PdfOnlyViewComponent, RouterModule],
  declarations: [PdfViewComponent, PdfCoBuyerViewComponent, PdfOnlyViewComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class OfferPdfViewModule { }
