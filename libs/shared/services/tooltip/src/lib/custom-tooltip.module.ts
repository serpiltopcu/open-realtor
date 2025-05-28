import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomTooltipComponent } from './custom-tooltip.component';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TooltipReadMoreComponent } from './tooltip-read-more/tooltip-read-more.component';

@NgModule({
  imports: [CommonModule,
    MatMenuModule,
    MatIconModule,
  ],
  declarations: [CustomTooltipComponent,TooltipReadMoreComponent],
  exports: [CustomTooltipComponent,TooltipReadMoreComponent],
})
export class CustomTooltipModule {}
