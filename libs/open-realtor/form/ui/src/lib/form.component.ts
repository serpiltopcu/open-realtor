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
import { Dialog } from '@angular/cdk/dialog';
import moment from 'moment';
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
import { AlertService } from '@open-realtor/shared/services/alert/src';
import {
  DialogService,
  FileService,
  GoogleMapsLoaderService,
  OfferCommonMethodService,
  StepNavigationService,
} from '@shared/common-methods';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AuthService } from '@open-realtor/login/data-access';
import { firstValueFrom, forkJoin } from 'rxjs';

declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [
    `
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
  checkHasPhoneVerification: boolean = false;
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
  pdfAttachment?: string;
  isBootstrapping = true;
  hideReferralSource: boolean = false;

  @ViewChildren('autoInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor(
    private formService: FormService,
    private googleMapsLoader: GoogleMapsLoaderService,
    private authService: AuthService,
    private confirmService: ConfirmService,
    private dialogService: DialogService,
    private fileService: FileService,
    private cdr: ChangeDetectorRef,
    public stepNavigationService: StepNavigationService,
    public offerCommonMethodService: OfferCommonMethodService,
    public dialog: Dialog,
    public alertService: AlertService
  ) {
    this.tooltipFields = this.offerCommonMethodService.getTooltipField();
  }

  ngOnInit(): void {
    this.date = moment(new Date());
    this.offerForm = this.offerCommonMethodService.initForm();
    this.offerValidityDateValueChanges();

    this.isBootstrapping = true;
    this.checkHasOfferPreparationAsync().then(() => {
      this.currentStep = this.checkHasPreparation ? 1 : 0;
      this.isBootstrapping = false;
    });
  }

  isNumber(value: any): boolean {
    return typeof value === 'number' && !isNaN(value);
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
            this.addOfferPreparation();
            this.openPhoneVerification();
          }
        }
        resolve();
      });
    });
  }

  offerValidityDateValueChanges() {
    this.offerForm
      .get('step2.OfferValidityDate')
      ?.valueChanges.subscribe((offerDate: Date) => {
        if (offerDate && offerDate.getFullYear() >= new Date().getFullYear()) {
          this.offerForm.get('step4.PSSignDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(offerDate, 15, {
              business: true,
              asString: true,
            })
          );

          var psDate = new Date(this.offerForm.get('step4.PSSignDate')?.value);
          this.offerForm.get('step4.ClosingDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(psDate, 30, {
              business: true,
              asString: true,
            })
          );
          this.offerForm.get('step6.Mortgage.FromDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(psDate, 7, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Mortgage.ToDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(psDate, 21, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Inspection.FromDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(offerDate, 7, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Inspection.ToDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(offerDate, 13, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Pest.FromDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(offerDate, 7, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Pest.ToDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(offerDate, 13, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Radon.FromDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(offerDate, 7, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Radon.ToDate')?.setValue(
            this.offerCommonMethodService.addDynamicDays(offerDate, 14, {
              asString: true,
            })
          );
        }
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
    const max = this.offerCommonMethodService.convertPriceToNumber(
      this.offerForm.get('step2.PurchasePrice')!.value
    );
    const ctrl = this.offerForm.get(
      'step7.EscalationClause.MaximumOfferPrice'
    )!;
    const v = this.offerCommonMethodService.convertPriceToNumber(ctrl.value);
    if (!isNaN(max) && !isNaN(v) && v > max) return;
  }

  patchOfferForm(data: GetDraftDetailResponseModel): void {
    this.offerForm = this.offerCommonMethodService.patchOfferForm(data);

    this.selectedFiles = data.CheckDocuments ?? [];
    this.selectedPreApprovalFiles = data.PreApprovalDocuments ?? [];
    this.offerValidityDateValueChanges();
  }

  onBuyerSignatureChanged(signatureBase64: string | null) {
    this.offerForm.get('step8.SignatureImage')?.setValue(signatureBase64);
    this.offerForm.get('step8.SignedAt')?.setValue(new Date().toISOString());
  }

  autoCompleteAddress(): void {
    this.inputs.forEach((inputRef, index) => {
      const autocomplete = new google.maps.places.Autocomplete(
        inputRef.nativeElement,
        {
          types: ['address'],
          componentRestrictions: { country: 'us' },
        }
      );

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place || !place.formatted_address) {
          return;
        }debugger

        const controlName = this.addressControls[index];
        const address = this.offerCommonMethodService.formatAddress(place);

        if (this.currentStep === 1) {
          this.offerForm.get(controlName)?.setValue(address);
        } else if (this.currentStep === 8 && index === 0) {
          this.offerForm
            .get('step8.Address')
            ?.setValue(address);
        } else if (this.currentStep === 8 && index === 1) {
          this.offerForm
            .get('step8.CoBuyer.Address')
            ?.setValue(address);
        }
      });
    });
  }

  
  // -------------------- Helpers --------------------
  onDateInput(event: Event, formPath: string): void {
    this.offerForm
      .get(formPath)
      ?.setValue(this.offerCommonMethodService.onDateInput(event, formPath), {
        emitEvent: false,
      });
  }

  updatePSSignDate(): void {
    const start = this.offerForm.get('step2.OfferValidityDate')?.value;
    if (start) {
      const startDate = new Date(start);
      const endDate = this.offerCommonMethodService.addDynamicDays(
        startDate,
        30,
        { asString: true }
      ) as string;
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

    if (this.currentStep === this.totalSteps || this.currentStep === 100) {
      this.viewModel = this.offerCommonMethodService.convertToModel(
        this.offerForm,
        [],
        []
      );
      this.dialogService.openPdfForm(this.viewModel, (pdf: any) => {
        this.pdfAttachment = pdf;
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

        if (!this.checkHasPhoneVerification) {
          this.openPhoneVerification();
          return;
        }
      }
      this.currentStep++;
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
      return false; // dialog kapatılırsa vs.
    }
  }

  openPhoneVerification() {
    if (this.checkHasPhoneVerification) return;

    this.dialogService.openPhoneVerification(() => {
      this.checkHasPhoneVerification = true;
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
      this.selectedPreApprovalFiles = this.fileService.removeFile(
        index,
        this.selectedPreApprovalFiles ?? []
      );
      this.setFormDocuments(
        'step5.PreApprovalDocuments',
        this.selectedPreApprovalFiles ?? []
      );
    } else {
      this.selectedFiles = this.fileService.removeFile(
        index,
        this.selectedFiles ?? []
      );
      this.setFormDocuments('step5.CheckDocuments', this.selectedFiles ?? []);
    }
  }

  async onFilesSelected(event: Event, type: string): Promise<void> {
    const fileModels = await this.fileService.handleFileSelection(event);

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
          this.checkHasPhoneVerification = res.Result;

          if (!this.checkHasPhoneVerification) {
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
        this.hideReferralSource = res.Result;
        this.totalSteps = this.totalSteps - 1;
      }
    });
  }

  submit() {
    this.isLoading = true;

    this.currentFormGroup = this.stepNavigationService.getStepGroup(
      this.offerForm,
      this.currentStep
    )!;
    if (this.currentFormGroup.valid) {
      {
        const checkFiles$ = this.offerCommonMethodService.uploadNewAttachments(
          this.selectedFiles ?? [],
          DocumentTypeModel.Check
        );

        const preApprovalFiles$ =
          this.offerCommonMethodService.uploadNewAttachments(
            this.selectedPreApprovalFiles ?? [],
            DocumentTypeModel.PreApproval
          );

        forkJoin([checkFiles$, preApprovalFiles$]).subscribe(
          ([updatedCheckFiles, updatedPreApprovalIds]) => {
            this.selectedFiles = updatedCheckFiles;
            this.selectedPreApprovalFiles = updatedPreApprovalIds;

            let model = this.offerCommonMethodService.convertToModel(
              this.offerForm,
              this.selectedPreApprovalFiles ?? [],
              this.selectedFiles ?? []
            );
            model.PdfAttachment = this.pdfAttachment;

            this.formService
              .addForm(model)
              .pipe(this.loader.save.track())
              .subscribe((res) => {
                this.isLoading = false;
                if (res.Success) {
                  this.dialogService.openThankYou({
                    hasCoBuyer: model.Buyer?.WillBuyWithSomeoneElse ?? false,
                    isHideRating: false,
                  } as any);
                  this.offerForm.reset();
                } else {
                  this.alertService.open({
                    message: res.ResultText,
                    type: 'warning',
                  });
                }
              });
          }
        );
      }
    }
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
      ...this.offerCommonMethodService.convertToModel(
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
      .subscribe((res) => {
        this.isLoading = false;
        if (res.Success) {
          this.alertService.open({
            message: res.ResultText,
            type: 'success',
            isOpenDialog: true,
          });
        }
      });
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
          this.offerValidityDateValueChanges();
          this.isLoading = false;
        }
      });
  }
}
