import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AddDocumentComponent } from './add/add-document.component';
import { Dialog } from '@angular/cdk/dialog';
import { DocumentService, GetDocumentListInfoResponseModel } from '@open-realtor/documents/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { Subscription } from 'rxjs';
import { EditDocumentComponent } from './edit/edit-document.component';
import { DashboardCommonMethodService } from '@shared/common-methods';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html'
})
export class DashboardDocumentsComponent implements OnInit, OnDestroy {
  private sub = new Subscription();
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  list!: GetDocumentListInfoResponseModel[];

  constructor(
    private confirmService: ConfirmService,
    private documentService: DocumentService,
    private alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    public dialog: Dialog
  ) {
    this.sub = this.refreshService.refresh$.subscribe(() => {
      this.getList();
    });
  }


  ngOnInit() {
    this.getList();
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  getList() {
    this.documentService.getList().subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;
      } else {
        this.list = [];
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    }
    );
  }

  toggleDropdown(index: number): void {
    if (this.dropdownIndex === index) {
      this.dropdownIndex = null;
    } else {
      this.dropdownIndex = index;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.action-dots')) {
      this.dropdownIndex = null;
    }
  }

  removeDocument(Id: string) {
    this.confirmService
      .confirm("Are you sure you want to remove this document?")
      .subscribe((response) => {
        if (response) {
          const data = {
            Id: Id,
          };

          this.documentService
            .delete(data)
            .subscribe((res: any) => {
              if (res.Success) {
                this.alertService.open({
                  message: res.ResultText,
                  type: 'success',
                });
                this.getList();
              } else {
                this.alertService.open({
                  message: res.ResultText,
                  type: 'danger',
                });
              }
            });
        }
      });
  }

  openDoc(doc: any) {
    const contentType = doc.ContentType;
    const base64Data = doc.File;

    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    const blob = new Blob([byteArray], { type: contentType });

    const blobUrl = URL.createObjectURL(blob);

    window.open(blobUrl, '_blank');
  }


  openAddDocument() {
    var dialogRef = this.dialog.open(AddDocumentComponent, {
      width: '1000px',
      disableClose: false
    });

    dialogRef.closed.subscribe(result => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }

  openUpdateName(arg: GetDocumentListInfoResponseModel) {

    var dialogRef = this.dialog.open(EditDocumentComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        FileName: arg.FileName,
        DocumentId: arg.Id
      }
    });

    dialogRef.closed.subscribe(result => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }
}
