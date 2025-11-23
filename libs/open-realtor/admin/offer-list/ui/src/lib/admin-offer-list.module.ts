import { DialogModule } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule, Routes } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { AdminOffersService } from '@open-realtor/admin/offer-list/data-access';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format/src';
import { CustomTooltipModule } from '@open-realtor/shared/services/tooltip/src';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner/src';
import { OfferStatusBadgeModule } from '@open-realtor/shared/ui/offer/offer-status-badge';
import { AdminOfferListComponent } from './admin-offer-list.component';
import { AdminOfferDetailComponent } from './offer-detail/admin-offer-detail.component';
import { AdminOfferDocumentListComponent } from './offer-document-list/admin-offer-document-list.component';
import { SendOfferMailComponent } from './send-offer-mail/send-offer-mail.component';
import { UpdateOfferStatusComponent } from './update-status/update-offer-status.component';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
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
    MatIconModule,
    NgxMaskDirective,
    NgxMaskPipe,
  ],
  providers: [AdminOffersService],
  declarations: [
    AdminOfferListComponent,
    UpdateOfferStatusComponent,
    AdminOfferDocumentListComponent,
    SendOfferMailComponent,
    AdminOfferDetailComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminOfferListModule {}
