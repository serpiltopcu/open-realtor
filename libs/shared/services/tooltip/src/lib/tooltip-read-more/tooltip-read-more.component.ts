import { Component, Inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

@Component({
    selector: 'app-tooltip-read-more',
    template: `<div class="section-one p-3 calculatorDialog">
    <div class="container mat-dialog-title" >

        <div style="display: flex; justify-content: flex-end;">
            <button mat-icon-button (click)="close()">
<mat-icon>X</mat-icon>         </button>
        </div>
        <div class="row">
            <div class="col-lg-10 m-auto">
                <div class="dash-input-wrapper mb-30 ">
                   {{data}}
                </div>
            </div>
        </div>

    </div>
</div>
  `
})
export class TooltipReadMoreComponent {
    constructor(@Inject(DIALOG_DATA) public data: string,
        private dialogRef: DialogRef<TooltipReadMoreComponent>) { }

    close() {
        this.dialogRef.close();
    }
}
