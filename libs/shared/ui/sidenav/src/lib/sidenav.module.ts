import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidenavComponent } from './sidenav.component';

@NgModule({
  imports: [CommonModule],
  exports: [SidenavComponent],
  declarations: [SidenavComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SidenavModule {}
