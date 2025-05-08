import { Component, Input } from '@angular/core';
import { TooltipContent } from '@open-realtor/open-realtor/form/data-access/src';

@Component({
  selector: 'app-custom-tooltip',
  templateUrl: './custom-tooltip.component.html',
  styles:[`.custom-tooltip-info{    padding: 10px;
      color: whitesmoke;
      background-color: rgb(0 0 0 / 76%);
      max-width: 250px;
      font-size: 12px;
      opacity: 1;
      border-radius: 7px;} .mat-icon{overflow:visible}`]
})
export class CustomTooltipComponent {
  // Input dekoratörü ile sınıf özelliği olarak tanımlanmalı
  @Input() data: any; 

  currentTooltipText: TooltipContent | null = null;

  setTooltipText(content: TooltipContent): void {
    this.currentTooltipText = content;
  }
}