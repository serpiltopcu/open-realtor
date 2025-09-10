import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { Subscription } from 'rxjs';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import {
  DocumentService,
  GetDocumentListInfoResponseModel,
} from '@open-realtor/documents/data-access';
import { DocumentsActionsBase } from './shared/document-list.base';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html',
  styles: [
    `
      @media (min-width: 992px) {
        .d-lg-table-block {
          display: table !important;
        }
      }
    `,
  ],
})
export class DashboardDocumentsComponent
  extends DocumentsActionsBase
  implements OnInit
{
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  list!: GetDocumentListInfoResponseModel[];
  statusFilterValue: string = 'all';

  constructor(
    confirmService: ConfirmService,
    documentService: DocumentService,
    alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    dialog: Dialog
  ) {
    super(confirmService, documentService, alertService, dialog);
    this.sub.add(this.refreshService.refresh$.subscribe(() => this.getList()));
  }

  ngOnInit() {
    this.getList();
  }

  protected getList() {
    this.documentService
      .getList({ type: this.statusFilterValue })
      .subscribe((res) => {
        if (res.Success) {
          this.list = res.Result;
        } else {
          this.list = [];
          this.alertService.open({ message: res.ResultText, type: 'warning' });
        }
      });
  }

  // Dropdown açık/kapalı kontrolün burada kalabilir (istersen base'e de alabiliriz)
  toggleDropdown(index: number) {
    this.dropdownIndex = this.dropdownIndex === index ? null : index;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.action-dots')) this.dropdownIndex = null;
  }
}
