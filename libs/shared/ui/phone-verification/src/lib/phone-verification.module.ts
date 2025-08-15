import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PhoneVerificationComponent } from './phone-verification.component';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { DashboardSpinnerModule} from '@open-realtor/shared/ui/dashboard/spinner';

@NgModule({
  imports: [CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    NgxMaskPipe,
    DashboardSpinnerModule
  ],
  exports: [PhoneVerificationComponent],
  declarations: [PhoneVerificationComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PhoneVerificationModule { }
