import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { Subscription, take } from 'rxjs';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import {
  DocumentService,
  GetDocumentListInfoResponseModel,
  GetDocumentListRequestModel,
} from '@open-realtor/documents/data-access';
import { DocumentsActionsBase } from './shared/document-list.base';
import { PageEvent } from '@angular/material/paginator';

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
  total = 0;
  pageIndex = 0;
  pageSize = 5;
  pageSizeOptions = [5, 10, 25, 50];
  trackById = (_: number, item: GetDocumentListInfoResponseModel) => item.Id;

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
    this.list = [];
    const model : GetDocumentListRequestModel={
      Type : this.statusFilterValue,
      Skip:  this.pageIndex,
      Take: this.pageSize
    }
    this.documentService
      .getList(model)
      .subscribe((res) => {
        if (res.Success) {
          this.list = res.Result;
          this.total = res.TotalCount;
           this.dropdownIndex = null;
        } else {
          this.list = [];
          this.alertService.open({ message: res.ResultText, type: 'warning' });
        }
      });
  }


onPageChange(ev: PageEvent | Event): void {
  if (ev && typeof (ev as PageEvent).pageIndex === 'number') {
    const pe = ev as PageEvent;
    this.pageIndex = pe.pageIndex;
    this.pageSize  = pe.pageSize;
  } else {
    const select = (ev as Event).target as HTMLSelectElement;
    this.pageIndex = 0;
    this.pageSize  = Number(select?.value ?? this.pageSize);
  }
  this.getList();
}

  toggleDropdown(index: number) {
    this.dropdownIndex = this.dropdownIndex === index ? null : index;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.action-dots')) this.dropdownIndex = null;
  }
}
