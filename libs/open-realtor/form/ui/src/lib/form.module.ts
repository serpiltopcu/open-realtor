import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormComponent } from './form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { FormViewComponent } from './view/form-view.component';
import { NgxMatDatetimePickerModule, NgxMatNativeDateModule, NgxMatTimepickerModule } from '@angular-material-components/datetime-picker';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { DialogModule } from '@angular/cdk/dialog';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format';
import { OverlayModule } from '@angular/cdk/overlay';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { CustomTooltipComponent } from './tooltip/custom-tooltip.component';

const routes: Routes = [
  {
    path: '',
    component: FormComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule ,
    MatInputModule ,
    MatFormFieldModule ,
    NgSelectModule,
    FormsModule,
    MatTooltipModule,
    MatSnackBarModule,
    DialogModule,
    CurrencyFormatModule,
    MatMenuModule,
    MatIconModule,
    RouterModule.forChild(routes),
  ],
  providers: [
    AlertService,
  ],
  exports: [FormComponent, FormViewComponent, CustomTooltipComponent],
  declarations: [FormComponent, FormViewComponent, CustomTooltipComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FormModule { }
