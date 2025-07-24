import { Injectable } from '@angular/core';
import { FormService } from '@open-realtor/form/data-access';
import { Observable, of } from 'rxjs';
import { AddDraftRequestModel, GetDraftDetailResponseModel, AttachmentModel } from '@open-realtor/form/data-access';

@Injectable({ providedIn: 'root' })
export class DraftService {

  constructor(private formService: FormService) { }

  saveDraft(model: AddDraftRequestModel): Observable<any> {
    return this.formService.addDraft(model);
  }

  loadDraft(draftId: string): Observable<GetDraftDetailResponseModel | null> {
    return new Observable((observer) => {
      this.formService.getDraft(draftId).subscribe((res) => {
        if (res.Success && res.Result && res.Result.CurrentStep > 0) {
          observer.next(res.Result);
        } else {
          observer.next(null);
        }
        observer.complete();
      });
    });
  }

  addPreparation(): Observable<boolean> {
    return new Observable((observer) => {
      this.formService.addPreparation().subscribe(res => {
        observer.next(res.Success);
        observer.complete();
      });
    });
  }
}
