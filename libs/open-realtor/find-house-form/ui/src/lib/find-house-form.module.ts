import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FindHouseFormComponent } from './find-house-form.component';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { InterceptorModule } from '@open-realtor/shared/interceptor';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format';
import { MatStepperModule } from '@angular/material/stepper';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgxSliderModule } from '@angular-slider/ngx-slider';

const routes: Routes = [
  {
    path: '',
    component: FindHouseFormComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InterceptorModule,
    RouterModule.forChild(routes),
    CurrencyFormatModule,
       MatStepperModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    NgxSliderModule,
    MatIconModule,
  ],
  declarations: [FindHouseFormComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FindHouseFormModule {}
