import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OfferUserDocumentListComponent } from './offer-user-document-list.component';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';

@NgModule({
  imports: [CommonModule,
        FormsModule,
        DashboardLoaderModule
  ],
  exports: [OfferUserDocumentListComponent],
  declarations: [OfferUserDocumentListComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class OfferUserDocumentListModule { }
