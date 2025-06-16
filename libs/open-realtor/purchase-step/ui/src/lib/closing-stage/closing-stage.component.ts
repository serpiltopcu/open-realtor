import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';

@Component({
    selector: 'app-closing-stage',
    templateUrl: './closing-stage.component.html',
    styles: [
        `.calculatorDialog .container {
  max-height: 70vh;
  overflow-y: auto;
}`
    ]
})

export class ClosingStageComponent {
    constructor(private dialogRef: DialogRef<ClosingStageComponent>) { }

    closeDialog(): void {
        this.dialogRef.close();
    }
}