import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LayoutComponent } from './layout.component';
import { HeaderModule } from '@open-realtor/shared/ui/header';
import { FooterModule } from '@open-realtor/shared/ui/footer';
import { RouterModule, Routes } from '@angular/router';
import { AiModule } from '@open-realtor/services/ai';
import { FacebookCallbackComponent } from './facebook-callback/facebook-callback.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { CookieBannerComponent } from './cookie-banner/cookie-banner.component';
import { DataDeletionComponent } from './data-deletion/data-deletion.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
      {
        path: 'home',
        loadChildren: () =>
          import('@open-realtor/home/ui').then((m) => m.HomeModule),
      },
      {
        path: 'form',
        loadChildren: () =>
          import('@open-realtor/form/ui').then((m) => m.FormModule),
      },
      {
        path: 'about-us',
        loadChildren: () =>
          import('@open-realtor/about-us/ui').then((m) => m.AboutUsModule),
      },
      {
        path: 'find-house',
        loadChildren: () =>
          import('@open-realtor/find-house-form/ui').then(
            (m) => m.FindHouseFormModule
          ),
      },
      {
        path: 'faq',
        loadChildren: () =>
          import('@open-realtor/faq/ui').then((m) => m.FaqModule),
      },
      {
        path: 'contact-us',
        loadChildren: () =>
          import('@open-realtor/contact-us/ui').then((m) => m.ContactUsModule),
      },
      {
        path: 'pricing',
        loadChildren: () =>
          import('@open-realtor/pricing/ui').then((m) => m.PricingModule),
      },
      {
        path: 'calculator',
        loadChildren: () =>
          import('@open-realtor/calculator/ui').then((m) => m.CalculatorModule),
      },
      {
        path: 'service-provider',
        loadChildren: () =>
          import('@open-realtor/service-provider/ui').then(
            (m) => m.ServiceProviderModule
          ),
      },
      {
        path: 'purchase-steps',
        loadChildren: () =>
          import('@open-realtor/purchase-step/ui').then(
            (m) => m.PurchaseStepModule
          ),
      },
      {
        path: 'confirm-email',
        loadChildren: () =>
          import('@open-realtor/confirm-email/ui').then(
            (m) => m.ConfirmEmailModule
          ),
      },
      {
        path: 'reset-password',
        loadChildren: () =>
          import('@open-realtor/reset-password/ui').then(
            (m) => m.ResetPasswordModule
          ),
      },
      {
        path: 'refer-a-friend',
        loadChildren: () =>
          import('@open-realtor/refer-a-friend/ui').then(
            (m) => m.ReferAFriendModule
          ),
      },
      {
        path: 'privacy-policy',
        component: PrivacyPolicyComponent,
      },
      {
        path: 'data-deletion',
        component: DataDeletionComponent,
      },
      {
        path: 'feedback',
        loadChildren: () =>
          import('@open-realtor/feedback/ui').then((m) => m.FeedbackModule),
      },
      {
        path: 'facebook-callback',
        component: FacebookCallbackComponent,
      },
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    HeaderModule,
    FooterModule,
    RouterModule.forChild(routes),
    AiModule,
  ],
  exports: [RouterModule],
  declarations: [
    LayoutComponent,
    FacebookCallbackComponent,
    PrivacyPolicyComponent,
    CookieBannerComponent,
    DataDeletionComponent,
  ],
  providers: [PrivacyPolicyComponent, CookieBannerComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LayoutModule {}
