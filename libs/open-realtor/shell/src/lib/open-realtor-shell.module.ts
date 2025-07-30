import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserModule } from '@angular/platform-browser';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { DialogModule } from '@angular/cdk/dialog';
import { NotFoundModule, NotFoundComponent } from '@open-realtor/not-found/ui'
import { InterceptorModule } from '@open-realtor/shared/interceptor';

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
  //{ path: '**', component:NotFoundComponent }
  { path: '**', redirectTo: '' }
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
    //NotFoundModule,
    RouterModule.forRoot(routes, {
      useHash: false,
      onSameUrlNavigation: 'reload',
      scrollPositionRestoration: 'enabled',
    })
  ],
  providers:[ provideNgxMask()]
})
export class OpenRealtorShellModule { }
