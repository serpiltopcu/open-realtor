import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormComponent } from './form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { RouterModule, Routes } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { DialogModule } from '@angular/cdk/dialog';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format';
import { CustomTooltipModule } from '@open-realtor/shared/services/tooltip';
import { HttpClientModule } from '@angular/common/http';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { ThankYouFormComponent } from './thank-you-form/thank-you-form.component';
import { MatIconModule } from '@angular/material/icon';
import { FormService } from '@open-realtor/form/data-access';
import { SignatureModule } from '@open-realtor/shared/ui/offer/signature';
import { FirebaseService } from '@open-realtor/shared/common-methods/src';
import { OfferUserDocumentListModule } from '@open-realtor/shared/ui/offer/document';
import { OfferPdfViewModule } from '@open-realtor/shared/ui/offer/pdf-view';
import { DraftListComponent } from './draft-list/draft-list.component';
import { PhoneVerificationModule } from '@open-realtor/shared/ui/phone-verification';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner/src';
import { OffersService } from '@open-realtor/offers/data-access';

const routes: Routes = [
  {
    path: '',
    component: FormComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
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
    NgxMaskDirective,
    NgxMaskPipe,
    MatIconModule,
    RouterModule.forChild(routes),
    SignatureModule,
    OfferUserDocumentListModule,
    OfferPdfViewModule,
    PhoneVerificationModule,
    DashboardSpinnerModule
  ],
  providers: [
    AlertService,
    FormService,
    FirebaseService,
    OffersService
  ],
  exports: [FormComponent,  ThankYouFormComponent,  DraftListComponent],
  declarations: [FormComponent, ThankYouFormComponent,  DraftListComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FormModule { }
