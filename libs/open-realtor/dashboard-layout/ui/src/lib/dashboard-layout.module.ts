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
            (m) => m.DashboardProfileComponent
          ),
      }
    ],
  },
  {
    path: '**',
    redirectTo: 'profile',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    DashboardHeaderModule,
    DashboardNavbarModule,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule],
  declarations: [DashboardLayoutComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})


export class DashboardLayoutModule { }
