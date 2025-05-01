import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LayoutComponent } from './layout.component';
import { HeaderModule } from '@open-realtor/shared/ui/header';
import { FooterModule } from '@open-realtor/shared/ui/footer';
import { RouterModule, Routes } from '@angular/router';
import { SidenavModule } from '@open-realtor/shared/ui/sidenav';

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
      //   { path: '', component: HomeComponent, data: { header: 'home' } },
      //   { path: 'form', component: FormComponent , data: { header: 'home' }},
      //   { path: 'find-house', component: FindHouseFormComponent, data: { header: 'home' } },
      //   { path: 'search', component: SearchComponent, data: { header: 'home' } },
      //   { path: 'detail', component: DetailComponent, data: { header: 'home' } },
      //   { path: 'about-us', component: AboutUsComponent , data: { header: 'home' }},
      {
        path: 'home',
        loadChildren: () =>
          import('@open-realtor/home/ui').then(
            (m) => m.HomeModule
          ),
      },
      {
        path: 'form',
        loadChildren: () =>
          import('@open-realtor/form/ui').then(
            (m) => m.FormModule
          ),
      }
    ],
  },
  {
    path: '**',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    HeaderModule,
    FooterModule,
    FormsModule,
    SidenavModule,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule],
  declarations: [LayoutComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})


export class LayoutModule { }
