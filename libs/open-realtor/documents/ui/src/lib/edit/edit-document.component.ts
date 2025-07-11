import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DocumentService, UpdateDocumentNameRequestModel } from '@open-realtor/documents/data-access';
import { loadingFor } from '@ngneat/loadoff';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { AlertService } from '@open-realtor/shared/services/alert';

@Component({
  selector: 'app-edit-dashboard',
  templateUrl: './edit-document.component.html',
  styles: [`.add-dashboard-body {

    background: #f9f3ef;
    padding: 80px 40px 30px;

      }

      .add-dashboard-body .dash-btn-two {
    font-weight: 500;
    color: #fff;
    min-width: 125px;
    font-size: 16px;
    text-align: center;
    padding: 0 25px;
    line-height: 45px;
    border-radius: 10px;
    background:  #0082E6;
}
    .add-dashboard-body .card-box {
    padding: 45px 60px 50px;
}
    .upload-btn input:not([type="radio"]):not([matInput]) {
    width: 100%;
    height: 55px;
    letter-spacing: -0.16px;
    border: 1px solid #e5e5e5;
    border-radius: 8px;
    padding: 0 20px;
    font-size: 16px;
    position: absolute;
    opacity: 0;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
}
    .upload-btn{
    font-size: 15px;
    letter-spacing: -.15px;
    font-weight: 500;
    width: 175px;
    line-height: 40px;
    height: 42px;
    text-align: center;
    border-radius: 7px;
    color: #0082E6;
    border: 1px solid #0082E6;
    cursor: pointer;
}
    .upload-box {
  border: 2px dashed #0d6efd;
  border-radius: 0.75rem;
  padding: 1.25rem;
  text-align: center;
  color: #0d6efd;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
}

.upload-box:hover {
  background-color: rgba(13,110,253,0.05);
  border-color: #0a58ca;
}
`],
})

export class EditDocumentComponent {
  form!: FormGroup;
  loader = loadingFor('save');
  originalExtension?: string | null = null;

  constructor(
    @Inject(DIALOG_DATA) public data: UpdateDocumentNameRequestModel,
    private documentService: DocumentService,
    private dialogRef: DialogRef,
    private fb: FormBuilder,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      fileName: ['', Validators.required]
    });

    this.getExtension();
    const extension = this.originalExtension ?? null;
    this.form.get('fileName')?.setValue(extension ? this.data.FileName.split(extension)[0] : this.data.FileName);
  }

  getExtension() {
    const lastDotIndex = this.data.FileName.lastIndexOf('.');
    if (lastDotIndex !== -1) {
      this.originalExtension = this.data.FileName.substring(lastDotIndex);
    }
  }

  closeDialog(): void { this.dialogRef.close() }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    let fileName = this.form.value.fileName;
    if (!fileName.includes('.')) {
      fileName += this.originalExtension ?? '';
    }

    let model: UpdateDocumentNameRequestModel = {
      DocumentId: this.data.DocumentId,
      FileName: fileName
    };

    this.documentService.updateDocumentName(model).pipe(this.loader.save.track()).subscribe((res) => {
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
