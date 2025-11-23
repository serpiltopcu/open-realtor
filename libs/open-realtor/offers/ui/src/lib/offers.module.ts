import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardOffersComponent } from './offers.component';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { OffersService } from '@open-realtor/offers/data-access';
import { DashboardOfferDetailComponent } from './offer-detail/offer-detail.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { NgSelectModule } from '@ng-select/ng-select';
import { DialogModule } from '@angular/cdk/dialog';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format';
import { CustomTooltipModule } from '@open-realtor/shared/services/tooltip';
import { HttpClientModule } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { OfferCommonMethodService } from '@shared/common-methods';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { SignatureModule } from '@open-realtor/shared/ui/offer/signature';
import { OfferPdfViewModule } from '@open-realtor/shared/ui/offer/pdf-view/src';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner';
import { DashboardMobileOfferListComponent } from './mobile-offer-list/mobile-offer-list.component';
import { OfferStatusBadgeModule } from '@open-realtor/shared/ui/offer/offer-status-badge';
import { OfferDocumentListComponent } from './offer-document-list/offer-document-list.component';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';

const routes: Routes = [
  {
    path: '',
    component: DashboardOffersComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    ReactiveFormsModule,
    NgSelectModule,
    FormsModule,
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
    DashboardLoaderModule,
    RouterModule.forChild(routes),
    SignatureModule,
    OfferPdfViewModule,
    MatTableModule,
    MatSortModule,
    DashboardSpinnerModule,
    OfferStatusBadgeModule,
    NgxMaskDirective,
    NgxMaskPipe,
  ],
  providers: [OffersService, OfferCommonMethodService],
  exports: [DashboardMobileOfferListComponent, DashboardOfferDetailComponent],
  declarations: [
    DashboardOffersComponent,
    DashboardOfferDetailComponent,
    DashboardMobileOfferListComponent,
    OfferDocumentListComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardOffersModule {}
