import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FindHouseFormComponent } from './find-house-form.component';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { MatChipsModule } from '@angular/material/chips';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { TagInputModule } from 'ngx-chips';
import { FindFormHouseService } from '@open-realtor/open-realtor/find-house-form/data-access/src';
import { AiModule, AiService } from '@open-realtor/shared/services/ai/src';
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
    RouterModule.forChild(routes),
    CurrencyFormatModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    NgxSliderModule,
    MatIconModule,
    MatChipsModule,
    MatAutocompleteModule,
    TagInputModule,
    AiModule
  ], 
   providers: [FindFormHouseService],
  declarations: [FindHouseFormComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FindHouseFormModule {}
