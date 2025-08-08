import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AdminOffersService,
  SendOfferMailPageModel,
  SendOfferMailRequest,
  UpdateOfferStatusRequest,
} from '@open-realtor/admin/offer-list/data-access';
import { loadingFor } from '@ngneat/loadoff';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';

@Component({
  selector: 'app-send-offer-mail',
  templateUrl: './send-offer-mail.component.html',
})
export class SendOfferMailComponent {
  form!: FormGroup;
  loader = loadingFor('save');
  constructor(
    @Inject(DIALOG_DATA) public data: SendOfferMailPageModel,
    private adminOffersService: AdminOffersService,
    private dialogRef: DialogRef,
    private fb: FormBuilder,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      TypeKey: ['', Validators.required]
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  sendMail() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    let model: SendOfferMailRequest = {
      OfferId: this.data.Id,
      TypeKey: this.form.value.TypeKey
    };

    this.adminOffersService
      .sendOfferEmail(model)
      .pipe(this.loader.save.track())
      .subscribe((res) => {
        if (res.Success) {
          this.alertService.open({
            message: "Send Mail!",
            type: 'success',
            isOpenDialog:true
          });
        } else {
          this.alertService.open({
            message: res.ResultText,
            type: 'warning',
          });
        }
      });
  }
}
