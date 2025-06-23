import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardOffersComponent } from './offers.component';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { InterceptorModule } from '@open-realtor/shared/interceptor';
import { OffersService } from '@open-realtor/open-realtor/offers/data-access/src';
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
    FormsModule,
    ReactiveFormsModule,
    InterceptorModule,
    RouterModule.forChild(routes),
  ],
  providers: [OffersService],
  declarations: [DashboardOffersComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardOffersModule { }
