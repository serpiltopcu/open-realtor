import { Injectable } from '@angular/core';
import { AttachmentModel } from '@open-realtor/form/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Injectable({ providedIn: 'root' })
export class FileService {
  private allowedExtensions = ['pdf', 'jpg', 'jpeg'];

  constructor(private alertService: AlertService) {}

  async handleFileSelection(event: Event): Promise<AttachmentModel[]> {
    const input = event.target as HTMLInputElement;
    if (!input.files) return [];

    const validFiles: File[] = [];
    for (const file of Array.from(input.files)) {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
      if (this.allowedExtensions.includes(ext)) {
        validFiles.push(file);
      } else {
        this.alertService.open({
          message: `You can only upload files in PDF or JPEG format: ${file.name}`,
          type: 'warning',
        });
      }
    }

    return await Promise.all(validFiles.map(file => this.toAttachmentModel(file)));
  }

  private toAttachmentModel(file: File): Promise<AttachmentModel> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve({ File: base64, FileName: file.name, ContentType: file.type });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  removeFile(index: number, files: AttachmentModel[]): AttachmentModel[] {
    return files.filter((_, i) => i !== index);
  }
}
