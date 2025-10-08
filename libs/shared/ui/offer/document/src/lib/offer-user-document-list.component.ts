import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { DocumentService } from '@open-realtor/documents/data-access';
import { DocumentItem } from '@open-realtor/form/data-access';

@Component({
  selector: 'app-offer-user-document-list',
  templateUrl: './offer-user-document-list.component.html',
  styles: [
    `
      .mat-icon {
        width: auto;
        height: auto;
      }
      .feedback-container {
        max-width: 600px;
        margin: 40px auto;
        padding: 20px;
        text-align: center;
        background: #f9f9f9;
        border-radius: 12px;
        box-shadow: 0 0 8px rgba(0, 0, 0, 0.1);
      }
      .stars {
        display: flex;
        justify-content: center;
        margin: 16px 0;
        gap: 8px;
        flex-wrap: wrap;
      }
      .star-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        font-size: 24px;
        cursor: pointer;
      }
      .star-label {
        font-size: 12px;
        margin-top: 4px;
        color: #555;
      }
      mat-icon {
        font-size: 32px;
      }
      mat-icon.active {
        color: #ffca28;
      }
      .comment-field {
        width: 100%;
        margin-bottom: 16px;
      }
    `,
  ],
})
export class OfferUserDocumentListComponent implements OnInit {
  documents?: DocumentItem[];
  modalInstance: any;
  @Output() documentsSelected = new EventEmitter<DocumentItem[]>();

  constructor(
    @Inject(DIALOG_DATA) public data: string,
    private documentService: DocumentService,
    public dialogRef: DialogRef
  ) {}

  ngOnInit() {
    this.documentService
      .getList({ Type: this.data } as any)
      .subscribe((docs) => {
        this.documents = docs.Result.map((doc) => ({
          ...doc,
          Selected: false,
        }));
      });
  }

  close() {
    this.dialogRef.close();
  }

  confirmSelection() {
    const selectedDocs = this.documents?.filter((d) => d.Selected);
    this.documentsSelected.emit(selectedDocs);
    this.dialogRef.close(selectedDocs);
  }
}
