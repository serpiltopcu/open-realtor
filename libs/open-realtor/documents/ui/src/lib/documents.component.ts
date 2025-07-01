import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AddDashboardComponent } from './add/add-dashboard.component';
import { Dialog } from '@angular/cdk/dialog';
import { DocumentService, GetDocumentListInfoResponseModel } from '@open-realtor/documents/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html'
})
export class DashboardDocumentsComponent implements OnInit, OnDestroy {
  private sub = new Subscription();
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  list: GetDocumentListInfoResponseModel[] = [];

  constructor(
    private confirmService: ConfirmService,
    private documentService: DocumentService,
    private alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    public dialog: Dialog
  ) {
    this.getList();
  }


  ngOnInit() {
    this.sub = this.refreshService.refresh$.subscribe(() => {
      this.getList();
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  getList() {
    this.documentService.getList().subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;
      } else {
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
    const contentType = doc.ContentType; // örnek: 'application/pdf'
    const base64Data = doc.File;

    // Base64'ü decode edip Uint8Array'e çevir
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    // Blob oluştur
    const blob = new Blob([byteArray], { type: contentType });

    // Blob URL oluştur
    const blobUrl = URL.createObjectURL(blob);

    // Yeni sekmede aç
    window.open(blobUrl, '_blank');
  }


  openAddDocument() {
    this.dialog.open(AddDashboardComponent, {
      width: '1000px',
      disableClose: false
    });
  }

}
