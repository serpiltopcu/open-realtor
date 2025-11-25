import { Dialog } from '@angular/cdk/dialog';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { loadingFor } from '@ngneat/loadoff';
import {
  AddDraftRequestModel,
  AttachmentModel,
  DocumentTypeModel,
  DraftItem,
  FormService,
  GetDraftDetailResponseModel,
  OfferDataForViewModel,
} from '@open-realtor/form/data-access';
import { AuthService } from '@open-realtor/login/data-access';
import {
  FileWithType,
  UploadOfferDocumentRequestModel
} from '@open-realtor/open-realtor/offers/data-access/src';
import { CustomHttpResponse } from '@open-realtor/shared/http-client/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import {
  addDynamicDays,
  AttachmentUploaderService,
  buyerCommissionRateInput,
  clearControlError,
  commissionText,
  convertPriceToNumber,
  DialogService,
  downPaymentAmount,
  findTooltipData,
  findTooltipDatas,
  formatAddress,
  GoogleMapsLoaderService,
  isNumber,
  isWeekday,
  loanAmount,
  OfferCommonMethodService,
  onDateInput,
  setControlError,
  setDefaultAdditionalDeposit,
  StepNavigationService,
  toOfferModel,
} from '@shared/common-methods';
import moment from 'moment';
import {
  catchError,
  concatMap,
  EMPTY,
  finalize,
  firstValueFrom,
  forkJoin,
  from,
  Observable,
  of,
  switchMap,
  toArray,
} from 'rxjs';

declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [
    `
      .filter-input-check li {
        width: calc(40% - 20px) !important;
      }
      .upload-btn-label,
      .upload-btn-label:active {
        color: #0082e6 !important;
        border: none;
      }
      .btn-font {
        font-size: 15px;
        letter-spacing: -0.15px;
        font-weight: 500;
      }
      .upload-btn input {
        position: absolute;
        opacity: 0;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
      }
      .upload-btn {
        font-size: 15px;
        letter-spacing: -0.15px;
        font-weight: 500;
        line-height: 40px;
        height: 42px;
        text-align: center;
        border-radius: 7px;
        color: #0082e6;
        border: 1px solid #0082e6;
        cursor: pointer;
      }
      .form-field {
        display: flex;
        flex-direction: column;
      }
      .time-section {
        max-width: 220px;
      }
      .time-input-wrapper {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .hint {
        font-size: 12px;
        color: gray;
        margin-top: 4px;
      }
      ::ng-deep .mat-mdc-form-field-subscript-wrapper {
        display: none;
      }
    `,
  ],
})
export class FormComponent implements OnInit, AfterViewInit {
  @ViewChild('picker') picker: any;
  loader = loadingFor('save');
  public date = moment();
  public dateControl = new FormControl(null);
  public minDate = new Date();
  public maxDate = new Date(2030, 11, 31);
  HasAnError: boolean = false;
  errorMessage: string = '';
  viewModel: OfferDataForViewModel = {} as OfferDataForViewModel;
  offerForm!: FormGroup;
  currentStep = 0;
  totalSteps = 9;
  draftId?: string;
  isReviewPdf: boolean = false;
  selectedPreApprovalFiles: AttachmentModel[] | null = [];
  selectedFiles: AttachmentModel[] | null = [];
  checkHasPreparation: boolean = false;
  isPhoneVerification: boolean = false;
  isSavedPreparation: boolean = false;
  currentFormGroup!: FormGroup;
  tooltipFields: any[] = [];
  addressFields = ['', '', ''];
  addressControls = [
    'step1.PropertyAddress',
    'step8.Address',
    'step8.CoBuyer.Address',
  ];
  preApprovalDocument: string = DocumentTypeModel.PreApproval;
  checkDocument: string = DocumentTypeModel.Check;
  isLoading: boolean = false;
  pdfAttachments?: FileWithType[];
  isBootstrapping = true;
  showReferralSource: boolean = false;
  @ViewChildren('autoInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;
  readonly findTooltipData = findTooltipData;
  readonly commissionText = commissionText;
  readonly buyerCommissionRateInput = buyerCommissionRateInput;
  readonly isWeekday = isWeekday;
  readonly downPaymentAmount = downPaymentAmount;
  readonly loanAmount = loanAmount;
  readonly isNumber = isNumber;
  readonly setControlError = setControlError;
  readonly clearControlError = clearControlError;

  constructor(
    private formService: FormService,
    private googleMapsLoader: GoogleMapsLoaderService,
    private authService: AuthService,
    private confirmService: ConfirmService,
    private dialogService: DialogService,
    private cdr: ChangeDetectorRef,
    private attachmentUploaderService: AttachmentUploaderService,
    public stepNavigationService: StepNavigationService,
    public offerCommonMethodService: OfferCommonMethodService,
    public dialog: Dialog,
    public alertService: AlertService
  ) {
    this.tooltipFields = findTooltipDatas();
  }

  async ngOnInit(): Promise<void> {
    this.date = moment(new Date());
    this.isBootstrapping = true;

    this.offerForm = await this.offerCommonMethodService.initForm();

    this.isPhoneVerification =
      this.offerCommonMethodService.isPhoneVerification;

    await this.checkHasOfferPreparationAsync();
    this.currentStep = this.checkHasPreparation ? 1 : 0;

    this.isBootstrapping = false;
  }

  private checkHasOfferPreparationAsync(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.authService.isAuthenticated) {
        resolve();
        return;
      }
      this.checkFirstOffer();
      this.formService.checkHasOfferPreparation().subscribe(async (res) => {
        if (res.Success) {
          if (res.Result.HasPreparation) {
            const phoneVerified = await this.checkPhoneVerification();
            if (!phoneVerified) {
              resolve();
              return;
            }

            this.checkHasPreparation = true;

            this.openDraftDialog(res.Result.Drafts);
          } else {
            //this.addOfferPreparation();
            this.openPhoneVerification();
          }
        }
        resolve();
      });
    });
  }

  ngAfterViewInit(): void {
    this.googleMapsLoader.load().then(() => {
      this.autoCompleteAddress();

      this.inputs.changes.subscribe(() => {
        this.autoCompleteAddress();
      });
    });
  }

  clampMaxToPurchase() {
    const max = convertPriceToNumber(
      this.offerForm.get('step2.PurchasePrice')!.value
    );
    const ctrl = this.offerForm.get(
      'step7.EscalationClause.MaximumOfferPrice'
    )!;
    const v = convertPriceToNumber(ctrl.value);
    if (!isNaN(max) && !isNaN(v) && v > max) return;
  }

  patchOfferForm(data: GetDraftDetailResponseModel): void {
    this.offerForm = this.offerCommonMethodService.patchOfferForm(data);

    this.selectedFiles = data.CheckDocuments ?? [];
    this.selectedPreApprovalFiles = data.PreApprovalDocuments ?? [];
  }

  onBuyerSignatureChanged(signatureBase64: string | null) {
    this.offerForm.get('step8.SignatureImage')?.setValue(signatureBase64);
    this.offerForm.get('step8.SignedAt')?.setValue(new Date().toISOString());
  }

  autoCompleteAddress(): void {
    const maBounds = new google.maps.LatLngBounds(
      { lat: 41.23, lng: -73.5 },
      { lat: 42.88, lng: -69.86 }
    );
    const maOrigin = new google.maps.LatLng(42.3601, -71.0589);

    this.inputs.forEach((inputRef, index) => {
      const autocomplete = new google.maps.places.Autocomplete(
        inputRef.nativeElement,
        {
          types: ['address'],
          componentRestrictions: { country: 'us' },
          bounds: maBounds,
          strictBounds: true,
          //  origin: maOrigin,
          fields: ['formatted_address', 'address_components', 'geometry'],
        }
      );

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place || !place.formatted_address) return;

        const stateShort = (place.address_components || []).find((c: any) =>
          c.types?.includes('administrative_area_level_1')
        )?.short_name;

        let controlPath = this.addressControls[index];

        if (this.currentStep === 8 && index === 0) {
          controlPath = this.addressControls[1];
        } else if (this.currentStep === 8 && index === 1) {
          controlPath = this.addressControls[2];
        }

        const ctrl = this.offerForm.get(controlPath);

        if (stateShort !== 'MA' && this.currentStep == 1) {
          const errors = { ...(ctrl?.errors || {}) };
          errors['stateNotMA'] = true;
          ctrl?.setErrors(errors);
          ctrl?.markAsTouched();
          ctrl?.setValue(null);
          inputRef.nativeElement.value = '';
          this.alertService.open({
            message: 'Please select an address in Massachusetts (MA).',
            type: 'warning',
          });
          return;
        }

        const errors = { ...(ctrl?.errors || {}) };
        delete errors['stateNotMA'];

        ctrl?.setErrors(Object.keys(errors).length ? errors : null);

        const address = formatAddress(place);
        ctrl?.setValue(address);
        ctrl?.markAsDirty();
        ctrl?.updateValueAndValidity({ emitEvent: false });
      });
    });
  }

  // -------------------- Helpers --------------------
  onDateInput(event: Event, formPath: string): void {
    this.offerForm.get(formPath)?.setValue(onDateInput(event), {
      emitEvent: false,
    });
  }

  updatePSSignDate(): void {
    const start = this.offerForm.get('step2.OfferValidityDate')?.value;
    if (start) {
      const startDate = new Date(start);
      const endDate = addDynamicDays(startDate, 30, {
        asString: true,
      }) as string;
      this.offerForm.get('step4.PSSignDate')?.setValue(endDate.split('T')[0]);
    }
  }

  // -------------------- Step Navigation --------------------
  nextStep(): void {
    this.currentFormGroup = this.stepNavigationService.getStepGroup(
      this.offerForm,
      this.currentStep
    )!;

    if (
      !this.currentFormGroup.valid ||
      !this.stepNavigationService.validateStep(this.offerForm, this.currentStep)
    ) {
      this.currentFormGroup.markAllAsTouched();
      this.alertService.openRequiredFieldAlert();
      return;
    }

    if (this.currentStep === this.totalSteps) {
      this.viewModel = toOfferModel(
        this.offerForm,
        [],
        []
      ) as OfferDataForViewModel;
      this.viewModel.IsFirstOffer = this.showReferralSource;

      const buyerInfo = this.offerForm.get('step8');

      this.viewModel.PdfName =
        this.offerCommonMethodService.createAttachmentName(
          buyerInfo?.get('FirstName')?.value +
            ' ' +
            buyerInfo?.get('LastName')?.value,
          buyerInfo?.get('Address')?.value
        );

      this.dialogService.openPdfForm(this.viewModel, (pdf: FileWithType[]) => {
        this.pdfAttachments = pdf;
        this.submit();
      });
    } else {
      if (this.currentStep === 0) {
        if (
          !this.offerForm.get('step0.IHaveEnoughFund')?.value ||
          !this.offerForm.get('step0.IHavePreApproval')?.value
        ) {
          this.HasAnError = true;
          this.errorMessage =
            'Please select both "I have enough fund" and "I have pre-approval" to proceed.';
          return;
        } else {
          this.HasAnError = false;
        }

        if (!this.authService.isAuthenticated) {
          this.dialogService.openLogin(() => {
            this.checkHasOfferPreparation();
            this.checkFirstOffer();
          });

          return;
        }

        if (!this.isPhoneVerification) {
          this.openPhoneVerification();
          return;
        }
      }
      this.currentStep++;
      if (this.currentStep == 3) setDefaultAdditionalDeposit(this.offerForm);

      this.cdr.detectChanges();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  processOfLogin() {
    this.nextStep();
    this.openDraftDialog();
  }

  async openDraftDialog(drafts?: DraftItem[]) {
    if (drafts == null || drafts.length === 0) return;
    if (drafts.length > 1) {
      this.dialogService.openDraftList(drafts, (draft) => {
        this.draftId = draft.DraftId;
        this.getDraft();
      });
    } else if (drafts.length === 1) {
      const ok = await this.confirmDraftSelection();
      if (ok) {
        this.draftId = drafts[0].DraftId;
        this.getDraft();
      }
    }
  }

  async confirmDraftSelection(): Promise<boolean> {
    try {
      const res = await firstValueFrom(
        this.confirmService.confirm('Do you want to continue with draft offer?')
      );
      return !!res;
    } catch {
      return false;
    }
  }

  openPhoneVerification() {
    if (this.isPhoneVerification) return;

    this.dialogService.openPhoneVerification(() => {
      this.isPhoneVerification = true;
      this.currentStep++;
      this.openDraftDialog();
    });
  }

  openExistDocuments(type: string): void {
    this.dialogService.openDocumentSelector(type, (files) => {
      if (type === DocumentTypeModel.PreApproval) {
        this.selectedPreApprovalFiles?.push(...files);
        this.setFormDocuments(
          'step5.PreApprovalDocuments',
          this.selectedPreApprovalFiles ?? []
        );
      } else {
        this.selectedFiles?.push(...files);
        this.setFormDocuments('step5.CheckDocuments', this.selectedFiles ?? []);
      }
    });
  }

  prevStep(): void {
    this.currentStep--;
  }

  // -------------------- File Handling --------------------
  removeFile(index: number, type: any): void {
    if (type === this.preApprovalDocument) {
      this.selectedPreApprovalFiles = this.attachmentUploaderService.removeFile(
        index,
        this.selectedPreApprovalFiles ?? []
      );
      this.setFormDocuments(
        'step5.PreApprovalDocuments',
        this.selectedPreApprovalFiles ?? []
      );
    } else {
      this.selectedFiles = this.attachmentUploaderService.removeFile(
        index,
        this.selectedFiles ?? []
      );
      this.setFormDocuments('step5.CheckDocuments', this.selectedFiles ?? []);
    }
  }

  async onFilesSelected(event: Event, type: string): Promise<void> {
    const fileModels = await this.attachmentUploaderService.handleFileSelection(
      event
    );

    if (type === this.preApprovalDocument) {
      this.selectedPreApprovalFiles ??= [];
      this.selectedPreApprovalFiles.push(...fileModels);
      this.setFormDocuments(
        'step5.PreApprovalDocuments',
        this.selectedPreApprovalFiles
      );
    } else {
      this.selectedFiles ??= [];
      this.selectedFiles.push(...fileModels);
      this.setFormDocuments('step5.CheckDocuments', this.selectedFiles);
    }
  }

  setFormDocuments(type: string, files: AttachmentModel[]) {
    this.offerForm
      .get(type)
      ?.setValue((files ?? []).map((f) => (f.Id ? { ...f, file: null } : f)));
  }

  checkHasOfferPreparation() {
    if (!this.authService.isAuthenticated) return;

    this.formService.checkHasOfferPreparation().subscribe(async (res) => {
      if (res.Success) {
        if (res.Result.HasPreparation) {
          const phoneVerified = await this.checkPhoneVerification();

          if (!phoneVerified) return;

          this.checkHasPreparation = res.Result.HasPreparation;

          this.currentStep++;
          this.openDraftDialog(res.Result.Drafts);
        } else {
          this.addOfferPreparation();
          this.openPhoneVerification();
        }
      }
    });
  }

  checkPhoneVerification(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.authService.isAuthenticated) {
        resolve(false);
        return;
      }

      this.formService.checkPhoneVerification().subscribe((res) => {
        if (res.Success) {
          this.isPhoneVerification = res.Result;

          if (!this.isPhoneVerification) {
            this.openPhoneVerification();
            resolve(false);
          } else {
            resolve(true);
          }
        } else {
          resolve(false);
        }
      });
    });
  }

  addOfferPreparation() {
    if (this.isSavedPreparation) return;
    this.formService.addPreparation().subscribe((res) => {
      if (res.Success) {
        this.isSavedPreparation = true;
      }
    });
  }

  checkFirstOffer() {
    return this.formService.checkFirstOffer().subscribe((res) => {
      if (res.Success) {
        this.showReferralSource = res.Result;
        this.totalSteps = this.totalSteps - 1;
      }
    });
  }

 submit() {
    // 1. Durum: Loading Başlangıcı
    this.isLoading = true; 

    this.currentFormGroup = this.stepNavigationService.getStepGroup(
      this.offerForm,
      this.currentStep
    )!;

    if (!this.currentFormGroup.valid) {
        this.isLoading = false; // Geçersizse loading'i kapat
        return; // Geçersiz formu gönderme
    }

    // Dosya yükleme Observable'larını tanımla
    const checkFiles$ = this.attachmentUploaderService.uploadNew(
      this.selectedFiles ?? [],
      DocumentTypeModel.Check
    );

    const preApprovalFiles$ = this.attachmentUploaderService.uploadNew(
      this.selectedPreApprovalFiles ?? [],
      DocumentTypeModel.PreApproval
    );

    // 2. Akış: forkJoin ile Check ve PreApproval dosyalarını yükle
    forkJoin([checkFiles$, preApprovalFiles$])
      .pipe(
        // Yüklemeler tamamlandıktan sonra ana forma geç
        switchMap(([updatedCheckFiles, updatedPreApprovalIds]) => {
          this.selectedFiles = updatedCheckFiles;
          this.selectedPreApprovalFiles = updatedPreApprovalIds;
          
          let model = toOfferModel(
            this.offerForm,
            this.selectedPreApprovalFiles ?? [],
            this.selectedFiles ?? []
          );

          // 3. Akış: Formu API'ye kaydet
          return this.formService.addForm(model)
            .pipe(
              this.loader.save.track(), // Yükleme takibi
              switchMap((res) => {
                if (!res.Success) {
                  this.alertService.open({
                    message: res.ResultText,
                    type: 'warning',
                  });
                  return EMPTY; // Hata varsa akışı sonlandır
                }

                // 4. Akış: PDF Eklerini Sıralı Yükle
                const attachments = this.pdfAttachments ?? [];
                if (attachments.length === 0) return of('NO_UPLOAD');

                return this.uploadAttachmentsSequentially$(
                  attachments,
                  res.Result // OfferId olarak kullanılıyor varsayıyorum
                );
              }),
              // catchError ekleyerek tüm iç hataları yakala
              catchError(err => {
                // PDF yüklemede veya Form kaydında bir hata olursa buraya düşer
                this.alertService.open({
                  message: err?.message ?? 'Bir hata oluştu.',
                  type: 'warning',
                });
                return EMPTY; // Akışı sonlandır
              })
            );
        }),
        // 5. Temizlik: Hata olsa da olmasa da loading'i kapat
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (_) => {
          // Başarılı tamamlama
          this.dialogService.openThankYou({
            hasCoBuyer: this.offerForm.value.Buyer?.WillBuyWithSomeoneElse ?? false,
            isHideRating: true,
          } as any);
        },
        // Harici hatalar (forkJoin'de veya en dış akışta oluşanlar)
        error: (err) => {
            // Eğer `catchError` akışı sonlandırmadıysa, buraya düşer
            this.alertService.open({
                message: err?.message ?? 'Yükleme sırasında beklenmedik bir hata oluştu.',
                type: 'warning',
            });
        }
      });
  }
  saveDraft() {
    this.isLoading = true;
    this.currentFormGroup = this.stepNavigationService.getStepGroup(
      this.offerForm,
      this.currentStep
    )!;

    if (
      !this.currentFormGroup.valid ||
      !this.stepNavigationService.validateStep(this.offerForm, this.currentStep)
    ) {
      this.currentFormGroup.markAllAsTouched();
      this.alertService.openRequiredFieldAlert();
      this.isLoading = false;
      return;
    }

    const model: AddDraftRequestModel = {
      CurrentStep: this.currentStep,
      DraftId: this.draftId,
      IsDraft: true,
      ...toOfferModel(
        this.offerForm,
        this.selectedPreApprovalFiles ?? [],
        this.selectedFiles ?? []
      ),
    };

    if (this.currentStep < 8) {
      model.Buyer = null;
      model.CoBuyer = null;
    }

    if (this.currentStep < 7) {
      model.EscalationClause = null;
    }

    if (this.currentStep < 6) {
      model.ContingencyData = null;
    }

    if (this.currentStep < 5) {
      model.PreApprovalDocuments = null;
      model.CheckDocuments = null;
    }

    this.formService
      .addDraft(model)
      .pipe(this.loader.save.track())
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.Success) {
            this.alertService.open({
              message: res.ResultText,
              type: 'success',
              isOpenDialog: true,
            });
          } else
            this.alertService.open({
              message: res?.ResultText || 'An error occurred while saving.',
              type: 'danger',
              isOpenDialog: true,
            });
        },
        error: (err) => {
          this.isLoading = false;
          this.alertService.open({
            message:
              err?.error?.ResultText || 'An error occurred while saving.',
            type: 'danger',
            isOpenDialog: true,
          });
        },
      });
  }

  private uploadAttachmentsSequentially$(
    files: FileWithType[],
    offerId: string
  ): Observable<CustomHttpResponse[]> {
      return from(files).pipe(
      concatMap((fileWithType) =>
        this.addPdfDocumentWithFile(
          fileWithType.FileData,
          fileWithType.Type,
          offerId
        )
      ),
      toArray()
    );
  }

  addPdfDocumentWithFile(
    pdf: File,
    type: string,
    offerId: string,
  ): Observable<CustomHttpResponse> {
    var model = {
      OfferId: offerId,
      File: pdf,
      TypeKey: type,
    } as UploadOfferDocumentRequestModel;

    return this.formService.uploadOfferDocument(model);
  }

  getDraft() {
    this.isLoading = true;
    this.formService
      .getDraft(this.draftId ?? '')
      .pipe(this.loader.save.track())
      .subscribe((res) => {
        if (res.Success && res.Result && res.Result.CurrentStep > 0) {
          this.offerForm = this.offerCommonMethodService.patchOfferForm(
            res.Result
          );
          this.currentStep = res.Result.CurrentStep;
          this.isLoading = false;
        }
      });
  }
}
