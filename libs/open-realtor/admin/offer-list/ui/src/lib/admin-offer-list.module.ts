import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminOfferListComponent } from './admin-offer-list.component';
import { AdminOffersService } from '@open-realtor/admin/offer-list/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { RouterModule, Routes } from '@angular/router';
import { UpdateOfferStatusComponent } from './update-status/update-offer-status.component';
import { SendOfferMailComponent } from './send-offer-mail/send-offer-mail.component';
import { OfferStatusBadgeModule } from '@open-realtor/shared/ui/offer/offer-status-badge';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner/src';
import { AdminOfferDocumentListComponent } from './offer-document-list/admin-offer-document-list.component';
const routes: Routes = [
  {
    path: '',
    component: AdminOfferListComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    ReactiveFormsModule,
    NgSelectModule,
    MatTableModule,
    MatSortModule,
    FormsModule,
    ReactiveFormsModule,
    DashboardLoaderModule,
    RouterModule.forChild(routes),
    OfferStatusBadgeModule,
    DashboardSpinnerModule,
  ],
  providers: [AdminOffersService],
  declarations: [
    AdminOfferListComponent,
    UpdateOfferStatusComponent,
    AdminOfferDocumentListComponent,
    SendOfferMailComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminOfferListModule {}
