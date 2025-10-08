import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Inject,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { loadingFor } from '@ngneat/loadoff';
import {
  AttachmentModel,
  DocumentTypeModel,
  OfferDataForViewModel,
} from '@open-realtor/form/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import {
  DialogService,
  GoogleMapsLoaderService,
  OfferCommonMethodService,
  StepNavigationService,
  buyerCommissionRateInput,
  formatAddress,
  onDateInput,
  isWeekday,
  addDynamicDays,
  toOfferModel,
  AttachmentUploaderService,
  findTooltipData,
  commissionText,
  downPaymentAmount,
  loanAmount,
  isNumber,
  setControlError,
  clearControlError,
} from '@shared/common-methods';
import {
  DocumentTypeKeyModel,
  GetOfferDetailResponseModel,
  OffersService,
  UpdateOfferRequest,
  UploadOfferDocumentRequestModel,
} from '@open-realtor/offers/data-access';
import {
  concatMap,
  EMPTY,
  finalize,
  forkJoin,
  from,
  Observable,
  of,
  switchMap,
  toArray,
} from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CustomHttpResponse } from '@open-realtor/shared/http-client/src';
declare const google: any;

@Component({
  selector: 'app-dashboard-offer-detail',
  templateUrl: './offer-detail.component.html',
  styles: [
    `
      .upload-btn-label,
      .upload-btn-label:active {
        color: #0082e6 !important;
        border: none;
      }
      .m-2p {
        margin: 2%;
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
      .pt-100 {
        padding-top: 70px;
      }
    `,
  ],
})
export class DashboardOfferDetailComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('picker') picker: any;
  loader = loadingFor('save');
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
  pdfAttachments?: File[];
  selectedPreApprovalFiles: AttachmentModel[] = [];
  selectedFiles: AttachmentModel[] = [];
  tooltipFields: any[] = [];
  addressFields = ['', '', ''];
  isLoading: boolean = false;
  addressControls = [
    'step1.PropertyAddress',
    'step8.Address',
    'step8.CoBuyer.Address',
  ];
  @ViewChildren('autoInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;
  preApprovalDocument: string = DocumentTypeModel.PreApproval;
  checkDocument: string = DocumentTypeModel.Check;
  editable = false;
  gmListeners: any[] = []; // Google listener
  destroyRef = inject(DestroyRef);
  hidePreview: boolean = false;
  readonly findTooltipData = findTooltipData;
  readonly commissionText = commissionText;
  readonly buyerCommissionRateInput = buyerCommissionRateInput;
  readonly isWeekday = isWeekday;
  readonly downPaymentAmount = downPaymentAmount;
  readonly loanAmount = loanAmount;
  readonly isNumber = isNumber;
  readonly setControlError = setControlError;

  constructor(
    @Inject(DIALOG_DATA) public data: GetOfferDetailResponseModel,
    private offersService: OffersService,
    private googleMapsLoader: GoogleMapsLoaderService,
    private dialogService: DialogService,
    private attachmentUploaderService: AttachmentUploaderService,
    public stepNavigationService: StepNavigationService,
    public offerCommonMethodService: OfferCommonMethodService,
    public dialogRef: DialogRef,
    public alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.patchOfferForm();
    this.offerValidityDateValueChanges();
  }

  ngOnDestroy(): void {
    this.gmListeners.forEach((l) => l.remove());
    this.gmListeners = [];
  }

  offerValidityDateValueChanges() {
    this.offerForm
      .get('step2.OfferValidityDate')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((offerDate: Date | string) => {
        const d = offerDate instanceof Date ? offerDate : new Date(offerDate);
        if (
          !isNaN(d.getTime()) &&
          d.getFullYear() >= new Date().getFullYear()
        ) {
          this.offerForm.get('step4.PSSignDate')?.setValue(
            addDynamicDays(d, 9, {
              business: true,
              asString: true,
            })
          );
          const ps = new Date(this.offerForm.get('step4.PSSignDate')?.value);
          this.offerForm.get('step4.ClosingDate')?.setValue(
            addDynamicDays(ps, 30, {
              business: true,
              asString: true,
            })
          );
          this.offerForm.get('step6.Mortgage.FromDate')?.setValue(
            addDynamicDays(ps, 1, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Mortgage.ToDate')?.setValue(
            addDynamicDays(ps, 7, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Inspection.FromDate')?.setValue(
            addDynamicDays(d, 4, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Inspection.ToDate')?.setValue(
            addDynamicDays(d, 8, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Pest.FromDate')?.setValue(
            addDynamicDays(d, 4, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Pest.ToDate')?.setValue(
            addDynamicDays(d, 8, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Radon.FromDate')?.setValue(
            addDynamicDays(d, 4, {
              asString: true,
            })
          );
          this.offerForm.get('step6.Radon.ToDate')?.setValue(
            addDynamicDays(d, 8, {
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

  onDateInput(event: Event, formPath: string): void {
    this.offerForm.get(formPath)?.setValue(onDateInput(event), {
      emitEvent: false,
    });
  }

  openDoc(doc: any) {
    const contentType = doc.ContentType;
    const base64Data = doc.File;

    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    const blob = new Blob([byteArray], { type: contentType });

    const blobUrl = URL.createObjectURL(blob);

    window.open(blobUrl, '_blank');
  }

  patchOfferForm(): void {
    this.offerForm = this.offerCommonMethodService.patchOfferForm(
      this.data,
      true
    );

    if (this.data.IsAdmin) {
      this.hidePreview = true;
      this.editable = this.data.IsEditable ? true : false;
    } else
      this.editable = this.offerCommonMethodService.canEditStatus(
        this.data.StatusKey
      );

    let isDraft = this.data.StatusKey === 'D';
    this.offerForm.get('step6.Inspection.IsView')?.setValue(!isDraft);
    this.offerForm.get('step6.LeadPaint.IsView')?.setValue(!isDraft);

    this.selectedFiles = this.data.CheckDocuments ?? [];
    this.selectedPreApprovalFiles = this.data.PreApprovalDocuments ?? [];
    this.setFormDocuments(
      'step5.PreApprovalDocuments',
      this.selectedPreApprovalFiles ?? []
    );
    this.setFormDocuments('step5.CheckDocuments', this.selectedFiles ?? []);

    if (this.editable) {
      this.offerForm.enable({ emitEvent: false });
    } else {
      this.offerForm.disable({ emitEvent: false });
    }
  }

  onBuyerSignatureChanged(signatureBase64: string | null) {
    this.offerForm.get('step8.SignatureImage')?.setValue(signatureBase64);
    this.offerForm.get('step8.SignedAt')?.setValue(new Date().toISOString());
  }

  autoCompleteAddress(): void {
    const maBounds = new google.maps.LatLngBounds(
      new google.maps.LatLng(41.1863, -73.5081),
      new google.maps.LatLng(42.8868, -69.9284)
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
          origin: maOrigin,
          fields: ['formatted_address', 'address_components', 'geometry'],
        }
      );

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place || !place.formatted_address) return;

        const stateShort = (place.address_components || []).find((c: any) =>
          c.types?.includes('administrative_area_level_1')
        )?.short_name;

        const controlPath = this.addressControls[index];
        const ctrl = this.offerForm.get(controlPath);

        if (stateShort !== 'MA') {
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

  openExistDocuments(type: string): void {
    this.dialogService.openDocumentSelector(type, (files) => {
      if (type === this.preApprovalDocument) {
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

  setFormDocuments(type: string, files: AttachmentModel[]) {
    this.offerForm
      .get(type)
      ?.setValue((files ?? []).map((f) => (f.Id ? { ...f, file: null } : f)));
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
    try {
      const fileModels = await Promise.all(
        await this.attachmentUploaderService.handleFileSelection(event)
      );
      if (type === this.preApprovalDocument) {
        this.selectedPreApprovalFiles.push(...fileModels);
        this.setFormDocuments(
          'step5.PreApprovalDocuments',
          this.selectedPreApprovalFiles
        );
      } else {
        this.selectedFiles.push(...fileModels);
        this.setFormDocuments('step5.CheckDocuments', this.selectedFiles);
      }
    } catch {
      /* toast vb. */
    }
  }

  openPdfForm() {
    if (!this.offerForm.valid && this.editable) {
      this.offerForm.markAllAsTouched();
      this.alertService.openRequiredFieldAlert();
      return;
    }

    this.isReviewPdf = true;
    let dat = toOfferModel(this.offerForm, [], []);
    this.dialogService.openPdfForm(dat, (pdf: any) => {
      this.pdfAttachments = pdf;
      this.submit();
    });
  }

  close() {
    this.dialogRef.close();
  }

  submit() {
    if (!this.editable) {
      this.alertService.open({
        message: 'You cannot edit this status.',
        type: 'warning',
      });
      return;
    }

    if (!this.offerForm.valid) {
      this.offerForm.markAllAsTouched();
      this.alertService.openRequiredFieldAlert();
      return;
    }

    if (!this.pdfAttachments) {
      this.alertService.open({
        message: 'Please, review your pdf!',
        type: 'warning',
      });
      return;
    }

    this.isLoading = true;

    const checkFiles$ = this.attachmentUploaderService.uploadNew(
      this.selectedFiles ?? [],
      DocumentTypeModel.Check
    );

    const preApprovalFiles$ = this.attachmentUploaderService.uploadNew(
      this.selectedPreApprovalFiles ?? [],
      DocumentTypeModel.PreApproval
    );

    forkJoin([checkFiles$, preApprovalFiles$]).subscribe(
      ([updatedCheckFiles, updatedPreApprovalIds]) => {
        this.selectedFiles = updatedCheckFiles;
        this.selectedPreApprovalFiles = updatedPreApprovalIds;

        let model = toOfferModel(
          this.offerForm,
          this.selectedPreApprovalFiles ?? [],
          this.selectedFiles ?? []
        );

        let requestModel: UpdateOfferRequest = {
          id: this.data.Id,
          ...model,
        };

        this.offersService
          .updateOffer(requestModel)
          .pipe(
            this.loader.save.track(),
            switchMap((res) => {
              if (!res.Success) {
                this.alertService.open({
                  message: res.ResultText,
                  type: 'warning',
                });
                return EMPTY;
              }

              const attachments = this.pdfAttachments ?? [];
              if (attachments.length === 0) return of('NO_UPLOAD');

              const types = [DocumentTypeKeyModel.BuyerPdfDocument];

              return this.uploadAttachmentsSequentially$(attachments, types);
            }),
            finalize(() => (this.isLoading = false))
          )
          .subscribe({
            next: (_) => {
              this.dialogService.openThankYou({
                hasCoBuyer: model.Buyer?.WillBuyWithSomeoneElse ?? false,
                isHideRating: true,
              } as any);
            },
            error: (err) =>
              this.alertService.open({
                message: err?.message ?? 'Error',
                type: 'warning',
              }),
          });
      }
    );
  }

  private uploadAttachmentsSequentially$(
    files: File[],
    types: string[]
  ): Observable<CustomHttpResponse[]> {
    const tasks = files.map((file, i) => ({ file, typeKey: types[i] }));

    return from(tasks).pipe(
      concatMap((t) => this.addPdfDocumentWithFile(t.file, t.typeKey)), // sıralı
      toArray() // tüm sonuçları bir dizi olarak döndür
    );
  }

  addPdfDocumentWithFile(
    pdf: File,
    type: string
  ): Observable<CustomHttpResponse> {
    var model = {
      OfferId: this.data.Id,
      File: pdf,
      TypeKey: type,
    } as UploadOfferDocumentRequestModel;

    return this.offersService.uploadOfferDocument(model);
  }
}
