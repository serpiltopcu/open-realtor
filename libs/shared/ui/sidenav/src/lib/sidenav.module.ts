import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidenavComponent } from './sidenav.component';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [CommonModule,
    RouterModule,
  ],
  exports: [SidenavComponent],
  declarations: [SidenavComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SidenavModule {}
