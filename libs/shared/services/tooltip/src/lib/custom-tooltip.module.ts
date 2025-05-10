import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomTooltipComponent } from './custom-tooltip.component';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

@NgModule({
  imports: [CommonModule,
    MatMenuModule,
    MatIconModule,
  ],
  declarations: [CustomTooltipComponent],
  exports: [CustomTooltipComponent],
})
export class CustomTooltipModule {}
