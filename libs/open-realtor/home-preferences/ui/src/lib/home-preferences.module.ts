import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CurrencyFormatModule } from '@open-realtor/shared/directives/currency-format';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { MatChipsModule } from '@angular/material/chips';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { TagInputModule } from 'ngx-chips';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner';
import { DashboardHomePreferencesComponent } from './home-preferences.component';
import { DashboardUpdateHomePreferenceComponent } from './update/update-home-preference.component';
import { DashboardHomePreferenceDetailComponent } from './detail/home-preference-detail.component';
import { HomePreferenceService } from '@open-realtor/home-preferences/data-access';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { DragDropModule } from '@angular/cdk/drag-drop';

const routes: Routes = [
  {
    path: '',
    component: DashboardHomePreferencesComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    FormsModule,
    ReactiveFormsModule,
    DashboardLoaderModule,
    RouterModule.forChild(routes),
    CurrencyFormatModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    NgxSliderModule,
    MatIconModule,
    MatChipsModule,
    MatAutocompleteModule,
    DashboardSpinnerModule,
  ],
  declarations: [
    DashboardHomePreferencesComponent,
    DashboardHomePreferenceDetailComponent,
    DashboardUpdateHomePreferenceComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [HomePreferenceService],
})
export class DashboardHomePreferencesModule {}
