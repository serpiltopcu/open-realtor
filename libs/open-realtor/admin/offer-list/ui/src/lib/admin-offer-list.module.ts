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
import { AdminOfferDetailComponent } from './offer-detail/admin-offer-detail.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { DialogModule } from '@angular/cdk/dialog';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format/src';
import { CustomTooltipModule } from '@open-realtor/shared/services/tooltip/src';
import { HttpClientModule } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatNativeDateModule } from '@angular/material/core';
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
    DashboardLoaderModule,
    RouterModule.forChild(routes),
    OfferStatusBadgeModule,
    DashboardSpinnerModule,
    MatTooltipModule,
    MatSnackBarModule,
    DialogModule,
    CurrencyFormatModule,
    CustomTooltipModule,
    HttpClientModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  providers: [AdminOffersService],
  declarations: [
    AdminOfferListComponent,
    UpdateOfferStatusComponent,
    AdminOfferDocumentListComponent,
    SendOfferMailComponent,
    AdminOfferDetailComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminOfferListModule {}
