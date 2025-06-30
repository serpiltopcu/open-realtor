import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { Component, Inject } from "@angular/core";
import { GetHomePreferenceDetailResponseModel } from "@open-realtor/home-preferences/data-access";


@Component({
    selector: 'app-home-preference-detail',
    templateUrl: './home-preference-detail.component.html',
    styles: [`.detail-body{padding:40px 40px 30px; background:#f9f3ef}`]
})
export class DashboardHomePreferenceDetailComponent {

    constructor(
        @Inject(DIALOG_DATA) public data: GetHomePreferenceDetailResponseModel,
        private dialogRef: DialogRef<DashboardHomePreferenceDetailComponent>) {
    }

    closeDialog(): void { this.dialogRef.close() }

}