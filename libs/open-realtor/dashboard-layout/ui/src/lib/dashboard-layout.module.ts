import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderModule } from '@open-realtor/shared/ui/header';
import { FooterModule } from '@open-realtor/shared/ui/footer';
import { RouterModule, Routes } from '@angular/router';
import { SidenavModule } from '@open-realtor/shared/ui/sidenav';
import { DashboardHeaderModule } from '@open-realtor/shared/ui/dashboard-header';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLayoutComponent } from './dashboard-layout.component';
import { ConfirmComponent } from '@open-realtor/shared/services/confirm/src/lib/confirm/confirm.component';
import { InterceptorModule } from '@open-realtor/shared/interceptor/src';

const routes: Routes = [
  {
    path: '',
    component: DashboardLayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'profile',
        pathMatch: 'full',
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('@open-realtor/profile/ui').then(
            (m) => m.DashboardProfileModule
          ),
      },
      {
        path: 'offers',
        loadChildren: () =>
          import('@open-realtor/offers/ui').then(
            (m) => m.DashboardOffersModule
          ),
      },
      {
        path: 'home-preferences',
        loadChildren: () =>
          import('@open-realtor/home-preferences/ui').then(
            (m) => m.DashboardHomePreferencesModule
          ),
      },
      {
        path: 'documents',
        loadChildren: () =>
          import('@open-realtor/documents/ui').then(
            (m) => m.DashboardDocumentsModule
          ),
      }
    ],
  }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    DashboardHeaderModule,
    DashboardNavbarModule,
    RouterModule.forChild(routes),
    InterceptorModule
  ],
  exports: [RouterModule],
  declarations: [DashboardLayoutComponent,ConfirmComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})


export class DashboardLayoutModule { }
