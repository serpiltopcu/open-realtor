import { DIALOG_DATA, DialogModule, DialogRef } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule, Routes } from '@angular/router';
import { BlockDirectErrorGuard } from '@open-realtor/shared/guards';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { InterceptorModule } from '@open-realtor/shared/interceptor';
import { ErrorComponent } from '@shared/ui/error';

import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('@open-realtor/layout/ui').then((m) => m.LayoutModule),
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('@open-realtor/dashboard-layout/ui').then(
        (m) => m.DashboardLayoutModule
      ),
  },
  {
    path: 'pdf-mobile-view/:offerId',
    loadChildren: () =>
      import(
        '@open-realtor/shared/ui/offer/pdf-view/src/lib/pdf-view.module'
      ).then((m) => m.OfferPdfViewModule),
  },
  {
    path: 'error',
    component: ErrorComponent,
    canActivate: [BlockDirectErrorGuard],
  },
  {
    path: '**',
    component: ErrorComponent,
    canActivate: [BlockDirectErrorGuard],
  },
];

@NgModule({
  imports: [
    CommonModule,
    CustomHttpClientModule,
    BrowserAnimationsModule,
    BrowserModule,
    DialogModule,
    MatSnackBarModule,
    InterceptorModule,
    NgxMaskDirective,
    NgxMaskPipe,
    RouterModule.forRoot(routes, {
      useHash: false,
      onSameUrlNavigation: 'reload',
      scrollPositionRestoration: 'enabled',
    }),
  ],
  providers: [  provideNgxMask()],
})
export class OpentrueShellModule {}
