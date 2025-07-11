import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AddDocumentRequestModel, DocumentService } from '@open-realtor/documents/data-access';
import { loadingFor } from '@ngneat/loadoff';
import { DialogRef } from '@angular/cdk/dialog';
import { AlertService } from '@open-realtor/shared/services/alert';

@Component({
  selector: 'app-add-document',
  templateUrl: './add-document.component.html',
  styles: [`.add-document-body {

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

export class AddDocumentComponent {
  selectedFileName: string | null = null;
  selectedFile: File | null = null;
  form!: FormGroup;
  loader = loadingFor('save');
  constructor(
    private fb: FormBuilder,
    private documentService: DocumentService,
    private dialogRef: DialogRef,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      documentType: [null, Validators.required],
      fileName: [''],
      file: ['', Validators.required],
    });
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      this.clearFile();
      return;
    }

    this.selectedFile = input.files[0];
    this.selectedFileName = this.selectedFile.name;

    this.form.patchValue({ file: this.selectedFile });
    this.form.get('file')?.updateValueAndValidity();
  }

  removeFile() {
    this.clearFile();
    // Ayrıca input'u resetlemek istersen:
    const input = document.getElementById('uploadPreApproval') as HTMLInputElement;
    if (input) input.value = '';
  }

  clearFile() {
    this.selectedFile = null;
    this.selectedFileName = null;
    this.form.patchValue({ file: null });
    this.form.get('file')?.updateValueAndValidity();
  }

  closeDialog(): void { this.dialogRef.close() }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64File = (reader.result as string).split(',')[1];
        let model: AddDocumentRequestModel = {
          File: base64File,
          FileName: this.form.value.fileName ?? this.selectedFile?.name,
          TypeKey: this.form.value.documentType,
          ContentType: this.selectedFile?.type
        };

        this.documentService.add(model).pipe(this.loader.save.track()).subscribe((res) => {
          if (res.Success) {
            this.dialogRef.close('submit');
          } else {
            this.alertService.open({
              message: res.ResultText,
              type: 'warning',
            });
          }

        });
      };
      reader.readAsDataURL(this.selectedFile);
    }

  }

}
