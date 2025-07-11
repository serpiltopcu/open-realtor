import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardHomePreferencesComponent } from './home-preferences.component';
import { HomePreferenceService } from '@open-realtor/home-preferences/data-access';
import { DashboardHomePreferenceDetailComponent } from './detail/home-preference-detail.component';
import {DashboardLoaderModule} from '@open-realtor/shared/ui/dashboard/loader';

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
  ],
  declarations: [DashboardHomePreferencesComponent, DashboardHomePreferenceDetailComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [HomePreferenceService],

})
export class DashboardHomePreferencesModule { }
