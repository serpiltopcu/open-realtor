import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { DraftItem } from '@open-realtor/form/data-access';

@Component({
    selector: 'app-draft-list',
    templateUrl: './draft-list.component.html',
    styles: [`.mat-icon{width:auto;height:auto}.feedback-container{max-width:600px;margin:40px auto;padding:20px;text-align:center;background:#f9f9f9;border-radius:12px;box-shadow:0 0 8px rgba(0,0,0,.1)}.stars{display:flex;justify-content:center;margin:16px 0;gap:8px;flex-wrap:wrap}.star-item{display:flex;flex-direction:column;align-items:center;font-size:24px;cursor:pointer}.star-label{font-size:12px;margin-top:4px;color:#555}mat-icon{font-size:32px}mat-icon.active{color:#ffca28}.comment-field{width:100%;margin-bottom:16px}
`]
})
export class DraftListComponent  {
    modalInstance: any;
    drafts: DraftItem[] = [];
    selectedDraft!: DraftItem | null;
    @Output() documentsSelected = new EventEmitter<DraftItem[]>();


    constructor(
        public dialogRef: DialogRef,
        @Inject(DIALOG_DATA) public data: DraftItem[]
    ) {  this.drafts = data;}


    selectOnlyThis(doc: DraftItem) {
        this.selectedDraft = doc;
    }

    close() {
        this.dialogRef.close();
    }

    confirmSelection() {
        this.dialogRef.close(this.selectedDraft);
    }
}