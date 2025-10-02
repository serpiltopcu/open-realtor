import { Injectable } from '@angular/core';
import { catchError, forkJoin, map, of } from 'rxjs';
import {
  AddDocumentRequestModel,
  DocumentService,
} from '@open-realtor/documents/data-access';
import { AttachmentModel } from '@open-realtor/form/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Injectable({ providedIn: 'root' })
export class AttachmentUploaderService {
  private allowedExtensions = ['pdf', 'jpg', 'jpeg'];
  
  constructor(private documentService: DocumentService,
    private alertService: AlertService
  ) {}

  uploadNew(attachments: AttachmentModel[], type: string) {
    const already = attachments.filter((x) => !!x.DocumentId);
    const news = attachments.filter((x) => !x.DocumentId);
    if (!news.length) return of(attachments);

    const requests = news.map((f) => {
      const payload: AddDocumentRequestModel = {
        File: f.File ?? '',
        FileName: f.FileName ?? '',
        ContentType: f.ContentType,
        TypeKey: type,
      };
      return this.documentService.add(payload).pipe(
        map((res) =>
          res.Success
            ? ({ ...f, DocumentId: res.Result, File: '' } as AttachmentModel)
            : f
        ),
        catchError(() => of(f))
      );
    });

    return forkJoin(requests).pipe(
      map((uploaded) => [...already, ...uploaded])
    );
  }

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
