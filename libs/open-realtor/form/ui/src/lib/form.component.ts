import {
  AfterViewInit,
  Component,
  ElementRef,
  numberAttribute,
  OnInit,
  QueryList,
  Renderer2,
  ViewChild,
  ViewChildren
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import moment from 'moment';
import { loadingFor } from '@ngneat/loadoff';
import { AddDraftRequestModel, AttachmentModel, DocumentItem, FormService, GetDraftDetailResponseModel, OfferDataForViewModel, OfferRequestModel } from '@open-realtor/form/data-access';
import { ThankYouFormComponent } from './thank-you-form/thank-you-form.component';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { FirebaseService, GoogleMapsLoaderService, OfferCommonMethodService } from '@shared/common-methods';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AuthService } from '@open-realtor/open-realtor/login/data-access/src';
import { LoginComponent } from '@open-realtor/login/ui';
import { PhoneVerificationComponent } from './phone-verification/phone-verification.component';
import { OfferUserDocumentListComponent } from '@open-realtor/shared/ui/offer/document/src/lib/offer-user-document-list.component';
import { PdfViewComponent } from '@open-realtor/shared/ui/offer/pdf-view/src/lib/pdf-view.component';

declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [`.btn-font{ font-size: 15px; letter-spacing: -.15px; font-weight: 500;}.upload-btn input{position:absolute;opacity:0;width:100%;height:100%;top:0;left:0}.upload-btn{font-size:15px;letter-spacing:-.15px;font-weight:500;line-height:40px;height:42px;text-align:center;border-radius:7px;color: #0082E6;border:1px solid  #0082E6;cursor:pointer}.form-field{display:flex;flex-direction:column}.time-section{max-width:220px}.time-input-wrapper{display:flex;gap:8px;align-items:center}.hint{font-size:12px;color:gray;margin-top:4px}::ng-deep .mat-mdc-form-field-subscript-wrapper{display:none}
`]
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
  isReviewPdf: boolean = false;
  selectedPreApprovalFiles: AttachmentModel[] | null = [];
  selectedFiles: AttachmentModel[] | null = [];
  checkHasPreparation: boolean = false;
  checkHasPhoneVerification: boolean = false;
  isSavedPreparation: boolean = false;
  currentFormGroup!: FormGroup;
  formattedDownPayment = '%';
  tooltipFields: any[] = [];
  addressFields = ['', '', ''];
  addressControls = ['step1.PropertyAddress', 'step8.Buyer.Address', 'step8.CoBuyer.Address'];
  @ViewChildren('autoInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor(private fb: FormBuilder, private formService: FormService, private googleMapsLoader: GoogleMapsLoaderService,
    private authService: AuthService,
    private confirmService: ConfirmService,
    public offerCommonMethodService: OfferCommonMethodService,
    public dialog: Dialog, public alertService: AlertService) {
    this.tooltipFields = this.offerCommonMethodService.getTooltipField();
  }

  ngOnInit(): void {
    this.date = moment(new Date());
    this.offerForm = this.offerCommonMethodService.initForm();
    this.offerForm.get('step2.OfferValidityDate')?.valueChanges.subscribe((offerDate: Date) => {

      if (offerDate && offerDate.getFullYear() >= (new Date()).getFullYear()) {
        this.offerForm.get('step4.PSSignDate')?.setValue(this.offerCommonMethodService.addDynamicDays(offerDate, 15, { business: true, asString: true }));

        var psDate = new Date(this.offerForm.get('step4.PSSignDate')?.value);
        this.offerForm.get('step4.ClosingDate')?.setValue(this.offerCommonMethodService.addDynamicDays(psDate, 30, { business: true, asString: true }));
        this.offerForm.get('step6.Mortgage.FromDate')?.setValue(this.offerCommonMethodService.addDynamicDays(psDate, 7, { asString: true }));
        this.offerForm.get('step6.Mortgage.ToDate')?.setValue(this.offerCommonMethodService.addDynamicDays(psDate, 21, { asString: true }));
        this.offerForm.get('step6.Inspection.FromDate')?.setValue(this.offerCommonMethodService.addDynamicDays(offerDate, 7, { asString: true }));
        this.offerForm.get('step6.Inspection.ToDate')?.setValue(this.offerCommonMethodService.addDynamicDays(offerDate, 13, { asString: true }));
        this.offerForm.get('step6.Pest.FromDate')?.setValue(this.offerCommonMethodService.addDynamicDays(offerDate, 7, { asString: true }));
        this.offerForm.get('step6.Pest.ToDate')?.setValue(this.offerCommonMethodService.addDynamicDays(offerDate, 13, { asString: true }));
        this.offerForm.get('step6.Radon.FromDate')?.setValue(this.offerCommonMethodService.addDynamicDays(offerDate, 7, { asString: true }));
        this.offerForm.get('step6.Radon.ToDate')?.setValue(this.offerCommonMethodService.addDynamicDays(offerDate, 14, { asString: true }));
      }
    });
    this.checkHasOfferPreparation();
  }

  ngAfterViewInit(): void {
    this.googleMapsLoader.load().then(() => {
      this.autoCompleteAddress();

      this.inputs.changes.subscribe(() => {
        this.autoCompleteAddress();
      });
    });
  }


  patchOfferForm(data: GetDraftDetailResponseModel): void {
    debugger
    this.offerForm = this.offerCommonMethodService.patchOfferForm(data);

    this.selectedFiles = data.InitialDepositDocuments ?? [];
    this.selectedPreApprovalFiles = data.PreApprovalDocuments ?? [];
  }

  onBuyerSignatureChanged(signatureBase64: string | null) {
    this.offerForm.get('step8.SignatureImage')?.setValue(signatureBase64);
    this.offerForm.get('step8.SignedAt')?.setValue(new Date());
  }

  autoCompleteAddress(): void {
    this.inputs.forEach((inputRef, index) => {
      const autocomplete = new google.maps.places.Autocomplete(inputRef.nativeElement, {
        types: ['address'],
        componentRestrictions: { country: 'us' },
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place || !place.formatted_address) {
          return;
        }

        const controlName = this.addressControls[index];
        this.offerForm.get(controlName)?.setValue(place.formatted_address);
      });
    });
  }

  // -------------------- Helpers --------------------
  onDateInput(event: Event, formPath: string): void {
    this.offerForm.get(formPath)?.setValue(this.offerCommonMethodService.onDateInput(event, formPath), { emitEvent: false });
  }

  updatePSSignDate(): void {
    const start = this.offerForm.get('step2.OfferValidityDate')?.value;
    if (start) {
      const startDate = new Date(start);
      const endDate = this.offerCommonMethodService.addBusinessDays(startDate, 30);
      this.offerForm.get('step4.PSSignDate')?.setValue(endDate.toISOString().split('T')[0]);
    }
  }

  // -------------------- Step Navigation --------------------
  nextStep(): void {
    this.getActiveFormStep();
    if (!this.currentFormGroup.valid || !this.checkValidPriceofStepByStep()) { this.currentFormGroup.markAllAsTouched(); return; }

    if (this.currentStep === this.totalSteps || this.currentStep === 100) {
      this.viewModel = this.offerCommonMethodService.convertToViewModel(this.offerForm, this.selectedPreApprovalFiles, this.selectedFiles);
      this.openPdfForm();
    } else {
      if (this.currentStep === 0) {
        if (!this.offerForm.get('step0.IHaveEnoughFund')?.value || !this.offerForm.get('step0.IHavePreApproval')?.value) {
          this.HasAnError = true;
          this.errorMessage = 'Please select both "I have enough fund" and "I have pre-approval" to proceed.';
          return;
        }
        if (!this.authService.isAuthenticated()) {
          this.openLogin();
          return;
        }

        if (!this.checkHasPhoneVerification) {
          this.openPhoneVerification();
          return;
        }
      }
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });

    }
  }

  checkValidPriceofStepByStep(): boolean {
    if (this.currentStep === 2) {
      if (this.offerForm.get('step2.PurchasePrice')?.value === '$' || this.offerForm.get('step2.PurchasePrice')?.value === '$0') {
        return false;
      }
    } else if (this.currentStep === 3) {
      if (this.offerForm.get('step3.AdditionalDeposit')?.value === '$' || this.offerForm.get('step3.AdditionalDeposit')?.value === '$0') {
        return false;
      }
      if (this.offerForm.get('step3.InitialDeposit')?.value === '$' || this.offerForm.get('step3.InitialDeposit')?.value === '$0') {
        return false;
      }
    } else if (this.currentStep === 6 && this.offerForm.get('step6.Inspection.IsSelect')?.value) {
      if (this.offerForm.get('step6.Inspection.DefectAllowance')?.value === '$' || this.offerForm.get('step6.Inspection.DefectAllowance')?.value === '$0') {
        return false;
      }
    }
    else if (this.currentStep === 7 && this.offerForm.get('step7.EscalationClause.IsSelect')?.value) {
      if (this.offerForm.get('step7.EscalationClause.MaximumOfferPrice')?.value === '$' || this.offerForm.get('step7.EscalationClause.MaximumOfferPrice')?.value === '$0') {
        return false;
      }
      if (this.offerForm.get('step7.EscalationClause.IncrementAmount')?.value === '$' || this.offerForm.get('step7.EscalationClause.IncrementAmount')?.value === '$0') {
        return false;
      }
    }
    return true;
  }

  // -------------------- Dialog --------------------

  openPdfForm(): void {
    this.isReviewPdf = true;
    var dialogRef = this.dialog.open(PdfViewComponent, {
      width: '80%',
      height: '90%',
      disableClose: false,
      data: this.viewModel,
    });

    dialogRef.closed.subscribe(result => {
      if (result === 'submit') {
        this.submit();
      }
    });
  }

  openLogin() {
    var dialogRef = this.dialog.open(LoginComponent, {
      width: '650px',
      disableClose: true
    });

    dialogRef.closed.subscribe(result => {
      if (result === 'success') {

        this.addOfferPreparation();

        if (this.checkHasPhoneVerification) {
          this.processOfLogin();
        } else {
          this.openPhoneVerification();
        }
      }
    });
  }

  processOfLogin() {
    this.nextStep();
    this.openDraftDialog();

  }

  openDraftDialog() {
    if (localStorage.getItem('draft_id') && localStorage.getItem('draft_id') != '0' && this.checkHasPhoneVerification) {
      this.confirmService
        .confirm("Do you want to continue with draft offer?")
        .subscribe((response) => {
          if (response) {
            this.getDraft();
          }
        })
    }
  }

  openPhoneVerification() {
    if (this.checkHasPhoneVerification) return;

    this.dialog.open(PhoneVerificationComponent, {
      width: '650px',
      disableClose: true
    }).closed.subscribe(result => {

      if (result === 'success') {
        this.checkHasPhoneVerification = true;
        this.currentStep++;
        this.openDraftDialog();
      }
    });
  }

  openExistDocuments(type: string): void {
    this.dialog.open(OfferUserDocumentListComponent, {
      width: '650px',
      disableClose: true,
      data: {
        type: type
      }
    }).closed.subscribe((selectedDocs => {
      const docs = selectedDocs as DocumentItem[] | null;
      if (docs && docs.length > 0) {
        const attachments: AttachmentModel[] = docs.map(doc => ({
          Id: doc.Id,
          FileName: doc.FileName,
          ContentType: doc.ContentType
        }));
        if (type === 'PreApprovalDocuments') {
          this.selectedPreApprovalFiles?.push(...attachments);
        } else {
          this.selectedFiles?.push(...attachments);
        }
      }
    }));
  }

  prevStep(): void {
    this.currentStep--;
  }

  get progress(): number {
    return ((this.currentStep) / this.totalSteps) * 100;
  }

  // -------------------- File Handling --------------------
  removeFile(index: number, type: 'PreApprovalDocuments' | 'CheckDocuments'): void {
    if (type === 'PreApprovalDocuments')
      this.selectedPreApprovalFiles = this.offerCommonMethodService.removeFile(index, this.selectedPreApprovalFiles ?? []);
    else
      this.selectedFiles = this.offerCommonMethodService.removeFile(index, this.selectedFiles ?? []);
  }

  onFilesSelected(event: Event, type: string): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    const allowedExtensions = ['pdf', 'jpg', 'jpeg'];
    const validFiles: File[] = [];

    Array.from(input.files).forEach(file => {
      const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
      if (allowedExtensions.includes(extension)) {
        validFiles.push(file);
      } else {
        this.alertService.open({
          message: `You can only upload files in PDF or JPEG format: ${file.name}`,
          type: 'warning',
        });
      }
    });

    const fileReadPromises = validFiles.map(file => {
      return new Promise<AttachmentModel>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve({
            File: base64,
            FileName: file.name,
            ContentType: file.type
          });
        };
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(fileReadPromises).then((fileModels: AttachmentModel[]) => {
      if (type === 'PreApprovalDocuments') {
        this.selectedPreApprovalFiles?.push(...fileModels);
      } else {
        this.selectedFiles?.push(...fileModels);
      }
    }).catch(error => {
    });
  }

  // -------------------- Tooltip --------------------

  findTooltipData(type: string) {
    return this.tooltipFields.find(t => t.name === type)?.tooltip;
  }

  checkHasOfferPreparation() {
    if (!this.authService.isAuthenticated())
      return;

    this.formService.checkHasOfferPreparation().subscribe(async (res) => {
      if (res.Success) {
        const phoneVerified = await this.checkPhoneVerification();

        if (!phoneVerified) return;

        this.checkHasPreparation = res.Result;
        this.currentStep++;
        this.openDraftDialog();
      }
    });
  }

  checkPhoneVerification(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.authService.isAuthenticated()) {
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

  submit() {
    this.getActiveFormStep();
    if (this.currentFormGroup.valid) {
      {
        let model = this.offerCommonMethodService.convertToModel(this.viewModel);
        this.formService.addForm(model).pipe(this.loader.save.track()).subscribe((res) => {

          if (res.Success) {
            this.removeLocaleStorage('draft_id');
            this.dialog.open(ThankYouFormComponent, {
              width: '80%',
              disableClose: true
            });
            this.offerForm.reset();
          } else {
            this.alertService.open({
              message: res.ResultText,
              type: 'warning',
            });
          }
        })
      }
    }
  }

  removeLocaleStorage(key: string) {
    localStorage.removeItem(key);
  }

  getActiveFormStep() {
    const currentStepKey = `step${this.currentStep}`;
    this.currentFormGroup = this.offerForm.get(currentStepKey) as FormGroup;
  }

  saveDraft() {
    this.getActiveFormStep();
    if (!this.currentFormGroup.valid || !this.checkValidPriceofStepByStep()) { this.currentFormGroup.markAllAsTouched(); return; }

    const model: AddDraftRequestModel = {
      CurrentStep: this.currentStep,
      DraftId: localStorage.getItem('draft_id'),
      IsDraft: true,
      ...this.offerCommonMethodService.convertToModelForDraft(this.offerForm, this.selectedPreApprovalFiles, this.selectedFiles)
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
      model.InitialDepositDocuments = null;
    }

    this.formService.addDraft(model).pipe(this.loader.save.track()).subscribe((res) => {
      if (res.Success) {
        this.alertService.open({
          message: res.ResultText,
          type: 'success',
        });
      }
    });
  }

  getDraft() {
    this.formService.getDraft().pipe(this.loader.save.track()).subscribe((res) => {
      if (res.Success && res.Result && res.Result.CurrentStep > 0) {
        this.offerForm = this.offerCommonMethodService.patchOfferForm(res.Result);
        this.currentStep = res.Result.CurrentStep;
      }
    });
  }
}
