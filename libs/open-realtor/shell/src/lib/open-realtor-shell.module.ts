import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LayoutComponent } from '@open-realtor/shared/layout/ui';
import { BrowserModule } from '@angular/platform-browser';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
// import { AuthGuard } from '@open-realtor/shared/guards';
// import { InterceptorModule } from '@open-realtor/shared/interceptors';

const routes: Routes = [
   {
    path: '',
    loadChildren: () =>
        import('@open-realtor/shared/layout/ui').then(
          (m) => m.LayoutModule
        ),
  },
  { path: '**', redirectTo: '' }
];


@NgModule({
    imports: [
      CommonModule,
       CustomHttpClientModule,
      // InterceptorModule,
      BrowserAnimationsModule,
      BrowserModule,
      RouterModule.forRoot(routes, {
        useHash: true,
        onSameUrlNavigation: 'reload',
      }),
    ],
    // exports: [RouterModule, CustomHttpClientModule],
    // providers: [AuthGuard],
  })
  export class OpenRealtorShellModule {}
  