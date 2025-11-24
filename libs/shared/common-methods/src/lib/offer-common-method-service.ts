import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DocumentService } from '@open-realtor/documents/data-access';
import {
  AuthService,
  GetProfileResponse,
} from '@open-realtor/login/data-access';
import {
  FileWithType,
  GetOfferDetailResponseModel,
  OffersService,
  UploadOfferDocumentRequestModel,
} from '@open-realtor/offers/data-access';
import { environment } from '@open-realtor/shared/environments';
import { bindOfferValidityDateChanges } from './offer/dates/date-helpers';
import { calculateAdditionalDeposit } from './offer/form/additional-deposit';
import {
  setupDynamicValidations,
  wireAdditionalDepositRecalc,
} from './offer/form/offer-dynamic-validation';
import {
  createOfferForm,
  patchOfferForm,
} from './offer/form/offer-form.factory';
import { concatMap, firstValueFrom, from, Observable, toArray } from 'rxjs';
import { CustomHttpResponse } from '@open-realtor/shared/http-client/src';

export enum OfferStatusEnumModel {
  WaitingCoBuyerSignature = 'WCS',
  Received = 'RC',
  Submitted = 'S',
  Accepted = 'A',
  AcceptedAsBackup = 'AB',
  Rejected = 'RJ',
  CounterOffer = 'CO',
  Draft = 'D',
}

export const EDITABLE_STATUSES = new Set(['WCS', 'D', 'RC']);

@Injectable({
  providedIn: 'root',
})
export class OfferCommonMethodService {
  userProfile: GetProfileResponse | null = null;
  opentrueRate = environment.commission;
  public isPhoneVerification: boolean = false;

  constructor(
    private fb: FormBuilder,
    private documentService: DocumentService,
    private authService: AuthService,
    private offersService: OffersService
  ) {}

  getMinFromPrice = (purchase: number) => {
    const raw = purchase > 0 ? (this.opentrueRate / purchase) * 100 : 0;
    return Math.ceil(raw * 100) / 100;
  };

  async initForm(): Promise<FormGroup> {
    const form = createOfferForm(this.fb, this.getMinFromPrice);

    setupDynamicValidations(form);

    bindOfferValidityDateChanges(form);

    await this.patchUserProfile(form);

    calculateAdditionalDeposit(form);
    wireAdditionalDepositRecalc(form);

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    form.get('step2.OfferValidityDate')?.setValue(tomorrow);
    form.get('step3.InitialDeposit')?.setValue('1000');
    return form;
  }

  private async patchUserProfile(form: FormGroup): Promise<void> {
    if (!this.authService.isAuthenticated) return;

    const res = await firstValueFrom(this.authService.getUserProfile());
    if (!res.Success) return;

    this.userProfile = res.Result;
    this.isPhoneVerification = !!this.userProfile.IsPhoneVerification;

    form.get('step8')?.patchValue({
      FirstName: this.userProfile.FirstName,
      LastName: this.userProfile.LastName,
      PhoneNumber: this.userProfile.PhoneNumber,
      Address: this.userProfile.Address,
      Email: this.userProfile.Email,
    });

    form.get('step8:PhoneNumber')?.disable();
    form.get('step8:Email')?.disable();
  }

  createAttachmentName(fullName: string, address: string): string {
    const safe = (s: string) =>
      (s ?? '')
        .trim()
        .replace(/\s+/g, '_') // boşlukları _
        .replace(/[\\/:*?"<>|]/g, '-'); // Windows yasak karakterleri

    const namePart = safe(fullName);
    const addrPart = safe((address ?? '').slice(0, 15));

    // UTC yyyyMMdd
    const now = new Date();
    const yyyy = now.getUTCFullYear();
    const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(now.getUTCDate()).padStart(2, '0');
    const datePart = `${yyyy}${mm}${dd}`;

    return `${namePart}_${addrPart}_${datePart}.pdf`;
  }

  patchOfferForm(
    data: GetOfferDetailResponseModel,
    isDetail = false
  ): FormGroup {
    const form = patchOfferForm(
      this.fb,
      data,
      isDetail,
      this.userProfile,
      this.getMinFromPrice
    );
    bindOfferValidityDateChanges(form);
    wireAdditionalDepositRecalc(form);
    return form;
  }

  canEditStatus(statusKey?: string): boolean {
    const EDITABLE_STATUSES = new Set(['WCS', 'D', 'RC']);
    return !!statusKey && EDITABLE_STATUSES.has(statusKey.toUpperCase());
  }

  uploadAttachmentsSequentially$(
    files: FileWithType[],
    id: string
  ): Observable<CustomHttpResponse[]> {
    return from(files).pipe(
      concatMap((fileWithType) =>
        this.addPdfDocumentWithFile(
          fileWithType.FileData,
          fileWithType.Type,
          id
        )
      ),
      toArray()
    );
  }

  addPdfDocumentWithFile(
    pdf: File,
    type: string,
    id: string
  ): Observable<CustomHttpResponse> {
    var model = {
      OfferId: id,
      File: pdf,
      TypeKey: type,
    } as UploadOfferDocumentRequestModel;

    return this.offersService.uploadOfferDocument(model);
  }
}
