import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';

@Component({
    selector: 'app-closing-stage',
    templateUrl: './closing-stage.component.html',
   
})

export class ClosingStageComponent {
    constructor(private dialogRef: DialogRef<ClosingStageComponent>) { }

    closeDialog(): void {
        this.dialogRef.close();
    }
}