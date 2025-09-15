import { Directive, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Dialog } from '@angular/cdk/dialog';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AlertService } from '@open-realtor/shared/services/alert';
import {
  DocumentService,
  GetDocumentListInfoResponseModel,
} from '@open-realtor/documents/data-access';
import { AddDocumentComponent } from '../add/add-document.component';
import { EditDocumentComponent } from '../edit/edit-document.component';

@Directive()
export abstract class DocumentsActionsBase implements OnDestroy {
  protected sub = new Subscription();

  constructor(
    protected confirmService: ConfirmService,
    protected documentService: DocumentService,
    protected alertService: AlertService,
    protected dialog: Dialog
  ) {}

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  protected abstract getList(): void;

  async openAddDocument(): Promise<void> {
    const ref = this.dialog.open(AddDocumentComponent, {
      width: '1000px',
      disableClose: true,
    });
    this.sub.add(
      ref.closed.subscribe((r) => {
        if (r === 'submit') this.getList();
      })
    );
  }

  async openUpdateName(arg: GetDocumentListInfoResponseModel): Promise<void> {
    const ref = this.dialog.open(EditDocumentComponent, {
      width: '1000px',
      disableClose: true,
      data: { FileName: arg.FileName, DocumentId: arg.Id },
    });
    this.sub.add(
      ref.closed.subscribe((r) => {
        if (r === 'submit') this.getList();
      })
    );
  }

  removeDocument(id: string): void {
    this.sub.add(
      this.confirmService
        .confirm('Are you sure you want to remove this document?')
        .subscribe((ok) => {
          if (!ok) return;
          this.documentService.delete({ Id: id }).subscribe((res: any) => {
            this.alertService.open({
              message: res.ResultText,
              type: res.Success ? 'success' : 'danger',
            });
            if (res.Success) this.getList();
          });
        })
    );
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
}
