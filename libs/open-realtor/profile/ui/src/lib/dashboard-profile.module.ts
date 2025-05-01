
import { CommonModule } from '@angular/common';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardProfileComponent } from './dashboard-profile.component';

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    FormsModule,
    ReactiveFormsModule
  ],
  declarations: [DashboardProfileComponent],
 schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardProfileModule {}
