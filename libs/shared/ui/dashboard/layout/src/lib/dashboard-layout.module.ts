import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { DashboardHeaderModule } from '@open-realtor/shared/ui/dashboard-header';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLayoutComponent } from './dashboard-layout.component';
import { ConfirmComponent } from '@open-realtor/shared/services/confirm/src/lib/confirm/confirm.component';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { AdminGuard, AuthGuard } from '@open-realtor/shared/guards';
import { AiModule } from '@open-realtor/services/ai';
import { HeaderModule } from '@open-realtor/shared/ui/header';
import { FooterModule } from '@open-realtor/shared/ui/footer';

const routes: Routes = [
  {
    path: '',
    component: DashboardLayoutComponent,
    children: [
      {
        path: 'index',
        loadChildren: () =>
          import('@open-realtor/dashboard/ui').then((m) => m.DashboardModule),
        canActivate: [AdminGuard],
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('@open-realtor/profile/ui').then(
            (m) => m.DashboardProfileModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'offers/detail/:offerId',
        loadChildren: () =>
          import('@open-realtor/offers/ui').then(
            (m) => m.DashboardOffersModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'offers/pdf/:offerId',
        loadChildren: () =>
          import('@open-realtor/offers/ui').then(
            (m) => m.DashboardOffersModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'offers',
        loadChildren: () =>
          import('@open-realtor/offers/ui').then(
            (m) => m.DashboardOffersModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'home-preferences',
        loadChildren: () =>
          import('@open-realtor/home-preferences/ui').then(
            (m) => m.DashboardHomePreferencesModule
          ),
        canActivate: [AuthGuard],
      },
       {
        path: 'home-preferences/detail/:id',
        loadChildren: () =>
          import('@open-realtor/home-preferences/ui').then(
            (m) => m.DashboardHomePreferencesModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'documents',
        loadChildren: () =>
          import('@open-realtor/documents/ui').then(
            (m) => m.DashboardDocumentsModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'task-timeline',
        loadChildren: () =>
          import('@open-realtor/task-timeline/ui').then(
            (m) => m.DashboardTaskTimelineModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'offer-list',
        loadChildren: () =>
          import('@open-realtor/admin/offer-list/ui').then(
            (m) => m.AdminOfferListModule
          ),
        canActivate: [AdminGuard],
      },
      {
        path: 'user-list',
        loadChildren: () =>
          import('@open-realtor/admin/users/ui').then(
            (m) => m.AdminUserListModule
          ),
        canActivate: [AdminGuard],
      },
      {
        path: 'home-preference-list',
        loadChildren: () =>
          import('@open-realtor/admin/home-preference-list/ui').then(
            (m) => m.AdminHomePreferenceListModule
          ),
        canActivate: [AdminGuard],
      },
      {
        path: 'refer-a-friend',
        loadChildren: () =>
          import('@open-realtor/admin/refer-a-friend/ui').then(
            (m) => m.AdminReferAFriendModule
          ),
        canActivate: [AdminGuard],
      },
      {
        path: 'feedback',
        loadChildren: () =>
          import('@open-realtor/admin/feedback/ui').then(
            (m) => m.AdminFeedbackModule
          ),
        canActivate: [AdminGuard],
      },
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    DashboardHeaderModule,
    DashboardNavbarModule,
    RouterModule.forChild(routes),
    AiModule,
    HeaderModule,
    FooterModule
  ],
  exports: [RouterModule],
  declarations: [DashboardLayoutComponent, ConfirmComponent],
  providers: [DashboardCommonMethodService, AuthGuard],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardLayoutModule {}
