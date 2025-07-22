import { Component, Inject, OnDestroy, OnInit } from "@angular/core";
import { GetTaskTimelineResponseModel, TaskTimelineService, UpdateStatusRequestModel } from '@open-realtor/task-timeline/data-access';
import { loadingFor } from '@ngneat/loadoff';
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { AlertService } from "@open-realtor/shared/services/alert";

@Component({
    selector: 'app-update-task-timeline-status',
    templateUrl: './update-task-timeline-status.component.html',
    styles: [``]
})
export class UpdateTaskTimelineStatusComponent {
    form!: FormGroup;
    loader = loadingFor('save');
    constructor(
        @Inject(DIALOG_DATA) public data: UpdateStatusRequestModel,
        private taskTimelineService: TaskTimelineService,
        private dialogRef: DialogRef,
        private fb: FormBuilder,
        public alertService: AlertService
    ) {
        this.form = this.fb.group({
            StatusKey: [data.StatusKey, Validators.required]
        });
    }

    closeDialog(): void { this.dialogRef.close() }

    update() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        let model: UpdateStatusRequestModel = {
            Id: this.data.Id,
            StatusKey: this.form.value.StatusKey
        }

        this.taskTimelineService.updateStatus(model).pipe(this.loader.save.track()).subscribe((res) => {
            if (res.Success) {
                this.dialogRef.close('submit');
            } else {
                this.alertService.open({
                    message: res.ResultText,
                    type: 'warning',
                });
            }
        });
    }
}
