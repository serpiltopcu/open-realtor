import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { InterceptorModule } from '@open-realtor/shared/interceptor';
import { DashboardHomePreferencesComponent } from './home-preferences.component';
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
    InterceptorModule,
    RouterModule.forChild(routes),
  ],
  declarations: [DashboardHomePreferencesComponent],
 schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardHomePreferencesModule {}
