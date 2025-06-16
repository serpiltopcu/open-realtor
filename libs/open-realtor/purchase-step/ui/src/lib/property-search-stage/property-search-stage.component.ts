import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';

@Component({
    selector: 'app-property-search-stagee',
    templateUrl: './property-search-stage.component.html',
    styles: [
        `.calculatorDialog .container {
  max-height: 70vh;
  overflow-y: auto;
}`
    ]
})

export class PropertySearchStageComponent {
    constructor(private dialogRef: DialogRef<PropertySearchStageComponent>) { }

    closeDialog(): void {
        this.dialogRef.close();
    }
}