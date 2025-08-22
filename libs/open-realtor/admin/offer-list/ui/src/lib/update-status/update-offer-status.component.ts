import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AdminOffersService,
  OFFER_STATUS_LABELS,
  UpdateOfferStatusRequest,
} from '@open-realtor/admin/offer-list/data-access';
import { loadingFor } from '@ngneat/loadoff';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';
import { OfferStatusEnumModel } from '@open-realtor/shared/common-methods/src';

@Component({
  selector: 'app-update-offer-status',
  templateUrl: './update-offer-status.component.html',
  styles: [``],
})
export class UpdateOfferStatusComponent {
  form!: FormGroup;
  loader = loadingFor('save');
    statusOptions = Object.values(OfferStatusEnumModel).map(v => ({
    value: v,
    label: OFFER_STATUS_LABELS[v]
  }));
  
  constructor(
    @Inject(DIALOG_DATA) public data: UpdateOfferStatusRequest,
    private adminOffersService: AdminOffersService,
    private dialogRef: DialogRef,
    private fb: FormBuilder,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      StatusKey: [data.StatusKey, Validators.required],
      Reason: [''],
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  update() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    let model: UpdateOfferStatusRequest = {
      Id: this.data.Id,
      StatusKey: this.form.value.StatusKey,
      Reason: this.form.value.Reason,
    };

    this.adminOffersService
      .updateStatus(model)
      .pipe(this.loader.save.track())
      .subscribe((res) => {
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
