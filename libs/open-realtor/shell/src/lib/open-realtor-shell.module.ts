import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserModule } from '@angular/platform-browser';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { DialogModule } from '@angular/cdk/dialog';
import { InterceptorModule } from '@open-realtor/shared/interceptor';
import { ErrorComponent } from '@shared/ui/error';
import { BlockDirectErrorGuard } from '@open-realtor/shared/guards';

import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('@open-realtor/layout/ui').then(
        (m) => m.LayoutModule
      ),
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('@open-realtor/dashboard-layout/ui').then(
        (m) => m.DashboardLayoutModule
      ),
  },
  { path: 'error', component: ErrorComponent, canActivate: [BlockDirectErrorGuard] },
  { path: '**', component: ErrorComponent, canActivate: [BlockDirectErrorGuard] }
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
    })
  ],
  providers: [provideNgxMask()]
})
export class OpentrueShellModule { }
