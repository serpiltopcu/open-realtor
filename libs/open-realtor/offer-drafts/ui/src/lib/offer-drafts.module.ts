import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { DashboardOfferDraftsComponent } from './offer-drafts.component';
import { OfferDraftsService } from '@open-realtor/offer-drafts/data-access';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';

const routes: Routes = [
  {
    path: '',
    component: DashboardOfferDraftsComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    RouterModule.forChild(routes),
  ],
  declarations: [DashboardOfferDraftsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [OfferDraftsService],

})
export class DashboardOfferDraftsModule {}
