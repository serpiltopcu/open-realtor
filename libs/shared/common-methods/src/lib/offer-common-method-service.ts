import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DocumentService } from '@open-realtor/documents/data-access';
import {
  AuthService,
  GetProfileResponse,
} from '@open-realtor/login/data-access';
import { GetOfferDetailResponseModel } from '@open-realtor/offers/data-access';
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

  constructor(
    private fb: FormBuilder,
    private documentService: DocumentService,
    private authService: AuthService
  ) {}

  getMinFromPrice = (purchase: number) => {
    const raw = purchase > 0 ? (this.opentrueRate / purchase) * 100 : 0;
    return Math.ceil(raw * 100) / 100;
  };

  initForm(): FormGroup {
    const form = createOfferForm(this.fb, this.getMinFromPrice);

    setupDynamicValidations(form);

    bindOfferValidityDateChanges(form);

    this.patchUserProfile(form);

    calculateAdditionalDeposit(form);
    wireAdditionalDepositRecalc(form);

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    form.get('step2.OfferValidityDate')?.setValue(tomorrow);
    form.get('step3.InitialDeposit')?.setValue('1000');
    return form;
  }

  private patchUserProfile(form: FormGroup) {
    if (!this.authService.isAuthenticated) return;
    this.authService.getUserProfile().subscribe((res) => {
      if (!res.Success) return;
      this.userProfile = res.Result;
      form.get('step8')?.patchValue({
        FirstName: this.userProfile?.FirstName,
        LastName: this.userProfile?.LastName,
        PhoneNumber: this.userProfile?.PhoneNumber,
        Address: this.userProfile?.Address,
        Email: this.userProfile?.Email,
      });
    });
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
}
