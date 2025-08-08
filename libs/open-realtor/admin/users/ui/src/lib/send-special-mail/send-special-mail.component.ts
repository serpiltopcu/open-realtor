import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { loadingFor } from '@ngneat/loadoff';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';
import {
  AdminUsersService,
  SendSpecialMailPageModel,
  SendSpecialMailReuqestModel,
} from '@open-realtor/open-realtor/admin/users/data-access/src';

@Component({
  selector: 'app-send-special-mail',
  templateUrl: './send-special-mail.component.html',
})
export class SendSpecialMailComponent {
  form!: FormGroup;
  loader = loadingFor('save');
  constructor(
    @Inject(DIALOG_DATA) public data: SendSpecialMailPageModel,
    private adminUsersService: AdminUsersService,
    private dialogRef: DialogRef,
    private fb: FormBuilder,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      email: [this.data.Mail, [Validators.required, Validators.email]],
      subject: ['', Validators.required],
      body: ['', Validators.required],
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

    let model: SendSpecialMailReuqestModel = {
      UserId: this.data.UserId,
      Mail: this.form.value.mail,
      Body: this.form.value.body,
      Subject: this.form.value.subject,
    };

    this.adminUsersService
      .sendSpecialEmail(model)
      .pipe(this.loader.save.track())
      .subscribe((res) => {
        if (res.Success) {
            this.closeDialog();
          this.alertService.open({
            message: 'Send Mail!',
            type: 'success',
            isOpenDialog: true,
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
