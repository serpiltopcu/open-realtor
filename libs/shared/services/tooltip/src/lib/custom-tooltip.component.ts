import { Dialog } from '@angular/cdk/dialog';
import { Component, Input } from '@angular/core';
import { TooltipContent } from '@open-realtor/open-realtor/form/data-access/src';
import { TooltipReadMoreComponent } from './tooltip-read-more/tooltip-read-more.component';
import { MatMenuTrigger } from '@angular/material/menu';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';

@Component({
  selector: 'app-custom-tooltip',
  templateUrl: './custom-tooltip.component.html',
  styles: [
    `
      .custom-tooltip-info,
      .mat-mdc-menu-item:not([disabled]):focus,
      .mat-mdc-menu-item:not([disabled]):hover {
        background-color: #fff;
      }
      .custom-tooltip-info {
        box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.1);
        border: 1px solid rgba(0, 0, 0, 0.1);
        padding: 10px;
        color: #000;
        font-size: 15px;
        max-width: 300px;
        opacity: 1;
        border-radius: 7px;
      }
      ::ng-deep .mat-mdc-menu-panel {
        background: none !important;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1), none, none,
          -4px 0 8px rgba(0, 0, 0, 0.05) !important;
      }

      .icon-info {
        cursor: pointer;
        margin-right: 8px;
        font-size: 17px;
        display: inline;
      }
      button {
        color: #0082e6;
        display: block;
      }
      .mat-elevation-z8,
      ::ng-deep .mat-mdc-elevation-specific.mat-elevation-z8 {
        box-shadow: none;
      }
    `,
  ],
})
export class CustomTooltipComponent {
  @Input() data: any;
  private closeTooltipTimeout: any;

  currentTooltipText: TooltipContent | null = null;
  constructor(private dialog: Dialog, private bp: BreakpointObserver) {}

  openTooltip(trigger: MatMenuTrigger, data: any): void {
    this.setTooltipText(data);
    trigger.openMenu();
  }

  cancelCloseTooltip(): void {
    clearTimeout(this.closeTooltipTimeout);
  }

  setTooltipText(content: TooltipContent): void {
    this.currentTooltipText = content;
  }

  openDialog(content: string): void {
    const isMobile =
      this.bp.isMatched(Breakpoints.Handset) ||
      this.bp.isMatched('(max-width: 768px)');

    this.dialog.open(TooltipReadMoreComponent, {
      data: content,
      width: isMobile ? '90vw' : '50vw',
      maxWidth: '100vw',
    });
  }
}
