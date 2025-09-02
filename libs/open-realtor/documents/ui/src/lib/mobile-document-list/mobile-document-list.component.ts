import {
  Component,
  HostBinding,
  HostListener,
  Inject,
  Input,
  OnInit,
} from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { loadingFor } from '@ngneat/loadoff';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { Router } from '@angular/router';
import { GetDocumentListInfoResponseModel } from '@open-realtor/open-realtor/documents/data-access/src';
import { DocumentsActionsBase } from '../shared/document-list.base';

declare const google: any;

@Component({
  selector: 'app-mobile-document-list',
  templateUrl: './mobile-document-list.component.html',
  styles: [
    `
      .offer-card {
        border-radius: 14px;
        cursor: pointer;
      }
    `,
  ],
})
export class DashboardMobileDocumentListComponent extends DocumentsActionsBase {
  protected override getList(): void {
    throw new Error('Method not implemented.');
  }
  @Input() data: GetDocumentListInfoResponseModel[] = [
    {} as GetDocumentListInfoResponseModel,
  ];

  isLoading: boolean = false;
  dropdownIndex: number | null = null;

  toggleDropdown(id: number | undefined, ev: MouseEvent) {
    if (!id) return;
    ev.stopPropagation();
    this.dropdownIndex = this.dropdownIndex === id ? null : id;
  }

  onAction(cb: () => void) {
    try {
      cb();
    } finally {
      this.dropdownIndex = null;
    }
  }

  @HostListener('document:click')
  closeAll() {
    this.dropdownIndex = null;
  }
}
