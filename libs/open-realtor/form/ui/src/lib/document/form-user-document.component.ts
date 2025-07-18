import { AfterViewInit, Component, ElementRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@angular/cdk/dialog';
import { DocumentItem, FormService } from '@open-realtor/form/data-access';

@Component({
    selector: 'app-form-user-document',
    templateUrl: './form-user-document.component.html',
    styles: [`.mat-icon{width:auto;height:auto}.feedback-container{max-width:600px;margin:40px auto;padding:20px;text-align:center;background:#f9f9f9;border-radius:12px;box-shadow:0 0 8px rgba(0,0,0,.1)}.stars{display:flex;justify-content:center;margin:16px 0;gap:8px;flex-wrap:wrap}.star-item{display:flex;flex-direction:column;align-items:center;font-size:24px;cursor:pointer}.star-label{font-size:12px;margin-top:4px;color:#555}mat-icon{font-size:32px}mat-icon.active{color:#ffca28}.comment-field{width:100%;margin-bottom:16px}
`]
})
export class FormUserDocumentComponent implements OnInit {
    documents: DocumentItem[] = [];
    modalInstance: any;
    @Output() documentsSelected = new EventEmitter<DocumentItem[]>();

    constructor(private formService: FormService,
        public dialogRef: DialogRef) { }

    ngOnInit() {
        this.formService.getUploadedDocuments().subscribe(docs => {
            this.documents= docs as DocumentItem[];
        });
    }
    
    close() {
        this.dialogRef.close();
    }

    confirmSelection() {
        const selectedDocs = this.documents.filter((d) => d.Selected);
        this.documentsSelected.emit(selectedDocs);
        this.dialogRef.close(selectedDocs);
    }
}