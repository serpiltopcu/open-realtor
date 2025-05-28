import { Dialog } from '@angular/cdk/dialog';
import { Component, Input } from '@angular/core';
import { TooltipContent } from '@open-realtor/open-realtor/form/data-access/src';
import { TooltipReadMoreComponent } from './tooltip-read-more/tooltip-read-more.component';

@Component({
  selector: 'app-custom-tooltip',
  templateUrl: './custom-tooltip.component.html',
  styles: [`.custom-tooltip-info{    padding: 10px;
      color: whitesmoke;
      background-color: rgb(0 0 0 / 76%);
      max-width: 250px;
      font-size: 12px;
      opacity: 1;
      border-radius: 7px;} .icon-info{cursor: pointer; margin-right: 8px;font-size:17px;display: inline;} button{color:white}`]
})
export class CustomTooltipComponent {
  @Input() data: any;

  currentTooltipText: TooltipContent | null = null;
  constructor(private dialog: Dialog) { }

  setTooltipText(content: TooltipContent): void {
    this.currentTooltipText = content;
  }

  openDialog(content: string): void {
    this.dialog.open(TooltipReadMoreComponent, {
      data: content,
      width: '50%'
    });
  }
}