import { Options } from '@angular-slider/ngx-slider';
import { ChangeDetectorRef, Component, OnInit, } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { ThankYouFindHomeComponent } from './thank-you-find-home/thank-you-find-home.component';
import { Dialog } from '@angular/cdk/dialog';
import { FindFormHouseRequest, FindFormHouseService } from '@open-realtor/find-house-form/data-access';
import { loadingFor } from '@ngneat/loadoff';
import { StepNavigationService } from '@shared/common-methods';
import { AuthService } from '@open-realtor/login/data-access';

@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
  styles: [`::ng-deep .ngx-slider .ngx-slider-selection{background:#000!important}::ng-deep .ngx-slider .ngx-slider-pointer{background-color:#000!important}.card-style-five>img{width:50px;height:50px}.option-box{padding:20px;border:2px solid #ccc;border-radius:8px;cursor:pointer;text-align:center;user-select:none;transition:.2s}.card-style-four:hover,.option-box:hover{border-color:#000}.card-style-four.selected,.option-box.selected{border-color:#000;background-color:rgb(0 0 0 / .14)}.card-style-four{padding:4px 18px;background:#fff;border:1px solid #e1e1e1;border-radius:30px;margin-left:1%;min-width:10%}@media (max-width:768px){.img-gallery{aspect-ratio:4/3}}@media (min-width:769px){.img-gallery{aspect-ratio:16/9}}.icon-img{width:30px;height:30px}.tag-input{letter-spacing:-.16px;border:1px solid #e5e5e5;border-radius:8px}::ng-deep .ng2-tag-input{border:none}.tag-input-container{position:relative;width:100%;max-width:100%}.search-icon{position:absolute;top:50%;left:12px;transform:translateY(-50%);color:#888;font-size:20px;z-index:1}.custom-tag-input ::ng-deep .ng2-tag-input__text-input{padding-left:36px!important;width:100%;box-sizing:border-box;font-size:16px}@media (max-width:600px){.search-icon{font-size:18px;left:10px}.custom-tag-input ::ng-deep .ng2-tag-input__text-input{font-size:14px;padding-left:32px!important}}::ng-deep mat-chip-option{padding:18px 35px;color:#000;background:#f4f4f4}::ng-deep mat-chip-option.mat-mdc-chip-selected{background-color:#0082E6}.mdc-text-field--outlined:not(.mdc-text-field--disabled) .mdc-text-field__input {
    caret-color: #0082E6 #3f51b5;}::ng-deep mat-chip-option * {pointer-events: auto !important;}`]
})
export class FindHouseFormComponent implements OnInit {
  currentStep = 1;
  totalSteps = 8;
  minValue = 0;
  maxValue = 500000;
  sliderMaxValue = 2000000;
  form!: FormGroup;
  formattedPhone = '';
  maxSliderPriceStr = '$2,000,000+';
  showMustOtherInput = false;
  showNiceOtherInput = false;
  hasSameOption = false;
  loader = loadingFor('save');
  sliderOptions: Options = {
    floor: 0,
    ceil: this.sliderMaxValue,
    step: 1000,
    translate: (value: number): string => {
      if (value === this.sliderMaxValue) {
        return this.maxSliderPriceStr;
      }
      return `$${value.toLocaleString()}`;
    }
  };

  mustNiceHaveOptions = [
    { label: 'Garage', img: 'assets/images/find-house/FindHome-garage.png', value: '01' },
    { label: 'Pool', img: 'assets/images/find-house/FindHome-pool.png', value: '02' },
    { label: 'Outdoor Space', img: 'assets/images/find-house/FindHome-outdoor.png', value: '03' },
    { label: 'View', img: 'assets/images/find-house/FindHome-View.png', value: '04' },
    { label: 'Central Air', img: 'assets/images/find-house/FindHome-AC.png', value: '05' },
    { label: 'Finished Basement', img: 'assets/images/find-house/FindHome-basement.png', value: '06' },
    { label: 'Open Floor Plan', img: 'assets/images/find-house/FindHome-open-floor.png', value: '07' },
    { label: 'Patio/Porch', img: 'assets/images/find-house/FindHome-porch.png', value: '08' },
    { label: 'Large Kitchen', img: 'assets/images/find-house/FindHome-kitchen.png', value: '09' },
    { label: 'Hardwood Floor', img: 'assets/images/find-house/FindHome-hardwood.png', value: '010' },
    { label: 'Good School District', img: 'assets/images/find-house/FindHome-School.png', value: '011' },
    { label: 'Home Office', img: 'assets/images/find-house/FindHome-home-office.png', value: '012' },
    { label: 'Fenced Backyard', img: 'assets/images/find-house/FindHome-backyard.png', value: '013' },
    { label: 'Fireplace', img: 'assets/images/find-house/FindHome-fireplace.png', value: '014' },
    { label: 'Recently Built', img: 'assets/images/find-house/Findhome-recent-built.png', value: '015' },
    { label: 'No HOA', img: 'assets/images/find-house/FindHome-no-HOA.png', value: '016' }
  ];

  mustHaveOptions = [...this.mustNiceHaveOptions];
  niceHaveOptions = [...this.mustNiceHaveOptions];

  homeTypeOptions = [
    { label: 'House', img: 'assets/images/find-house/house.png', value: '1' },
    { label: 'Condo/Co-op', img: 'assets/images/find-house/condo.png', value: '2' },
    { label: 'Townhome', img: 'assets/images/find-house/townhouse.png', value: '3' },
    { label: 'Lot/Land', img: 'assets/images/find-house/land.png', value: '4' },
    { label: 'Multi-family', img: 'assets/images/find-house/multifamily.png', value: '5' },
    { label: 'Manufactured', img: 'assets/images/find-house/manufactured.png', value: '5' },
  ];

  townCtrl = new FormControl('');
  selectedTowns: string[] = [];
  allTowns: string[] = [
    "Abington", "Acton", "Acushnet", "Adams", "Agawam", "Alford", "Amesbury", "Amherst",
    "Andover", "Arlington", "Ashburnham", "Ashby", "Ashfield", "Ashland", "Athol", "Attleboro",
    "Auburn", "Avon", "Ayer", "Barnstable", "Barre", "Becket", "Bedford", "Belchertown", "Bellingham",
    "Belmont", "Berkley", "Berlin", "Bernardston", "Beverly", "Billerica", "Blackstone", "Blandford",
    "Bolton", "Boston", "Bourne", "Boxborough", "Boxford", "Boylston", "Braintree", "Brewster",
    "Bridgewater", "Brimfield", "Brockton", "Brookfield", "Brookline", "Buckland", "Burlington",
    "Cambridge", "Canton", "Carlisle", "Carver", "Charlemont", "Charlton", "Chatham", "Chelmsford",
    "Chelsea", "Cheshire", "Chester", "Chesterfield", "Chicopee", "Chilmark", "Clarksburg", "Clinton",
    "Cohasset", "Colrain", "Concord", "Conway", "Cummington", "Dalton", "Danvers", "Dartmouth",
    "Dedham", "Deerfield", "Dennis", "Dighton", "Douglas", "Dover", "Dracut", "Dudley", "Dunstable",
    "Duxbury", "East Bridgewater", "East Brookfield", "East Longmeadow", "Eastham", "Easthampton",
    "Easton", "Edgartown", "Egremont", "Erving", "Essex", "Everett", "Fairhaven", "Fall River",
    "Falmouth", "Fitchburg", "Florida", "Foxborough", "Framingham", "Franklin", "Freetown", "Gardner",
    "Georgetown", "Gill", "Gloucester", "Goshen", "Gosnold", "Grafton", "Granby", "Granville", "Great Barrington",
    "Greenfield", "Groton", "Groveland", "Hadley", "Halifax", "Hamilton", "Hampden", "Hancock", "Hanover",
    "Hanson", "Hardwick", "Harvard", "Harwich", "Hatfield", "Haverhill", "Hawley", "Heath", "Hingham",
    "Hinsdale", "Holbrook", "Holden", "Holland", "Holliston", "Holyoke", "Hopedale", "Hopkinton",
    "Hubbardston", "Hudson", "Hull", "Huntington", "Ipswich", "Kingston", "Lakeville", "Lancaster",
    "Lanesborough", "Lawrence", "Lee", "Leicester", "Lenox", "Leominster", "Leverett", "Lexington",
    "Leyden", "Lincoln", "Littleton", "Longmeadow", "Lowell", "Ludlow", "Lunenburg", "Lynn", "Lynnfield",
    "Malden", "Manchester-by-the-Sea", "Mansfield", "Marblehead", "Marion", "Marlborough", "Marshfield",
    "Mashpee", "Mattapoisett", "Maynard", "Medfield", "Medford", "Medway", "Melrose", "Mendon", "Merrimac",
    "Methuen", "Middleborough", "Middlefield", "Middleton", "Milford", "Millbury", "Millis", "Millville",
    "Milton", "Monroe", "Monson", "Montague", "Monterey", "Montgomery", "Mount Washington", "Nahant",
    "Nantucket", "Natick", "Needham", "New Ashford", "New Bedford", "New Braintree", "New Marlborough",
    "New Salem", "Newbury", "Newburyport", "Newton", "Norfolk", "North Adams", "North Andover",
    "North Attleborough", "North Brookfield", "North Reading", "Northampton", "Northborough",
    "Northbridge", "Northfield", "Norton", "Norwell", "Norwood", "Oak Bluffs", "Oakham", "Orange",
    "Orleans", "Otis", "Oxford", "Palmer", "Paxton", "Peabody", "Pelham", "Pembroke", "Pepperell",
    "Peru", "Petersham", "Phillipston", "Pittsfield", "Plainfield", "Plainville", "Plymouth",
    "Plympton", "Princeton", "Provincetown", "Quincy", "Randolph", "Raynham", "Reading", "Rehoboth",
    "Revere", "Richmond", "Rochester", "Rockland", "Rockport", "Rowe", "Rowley", "Royalston",
    "Russell", "Rutland", "Salem", "Salisbury", "Sandisfield", "Sandwich", "Saugus", "Savoy",
    "Scituate", "Seekonk", "Sharon", "Sheffield", "Shelburne", "Sherborn", "Shirley", "Shrewsbury",
    "Shutesbury", "Somerset", "Somerville", "South Hadley", "Southampton", "Southborough", "Southbridge",
    "Southwick", "Spencer", "Springfield", "Sterling", "Stockbridge", "Stoneham", "Stoughton",
    "Stow", "Sturbridge", "Sudbury", "Sunderland", "Sutton", "Swampscott", "Swansea", "Taunton",
    "Templeton", "Tewksbury", "Tisbury", "Tolland", "Topsfield", "Townsend", "Truro", "Tyngsborough",
    "Tyringham", "Upton", "Uxbridge", "Wakefield", "Wales", "Walpole", "Waltham", "Ware", "Wareham",
    "Warren", "Warwick", "Washington", "Watertown", "Wayland", "Webster", "Wellesley", "Wellfleet",
    "Wendell", "West Boylston", "West Bridgewater", "West Brookfield", "West Newbury", "West Springfield",
    "West Stockbridge", "West Tisbury", "Westborough", "Westfield", "Westford", "Westhampton",
    "Westminster", "Weston", "Westport", "Westwood", "Weymouth", "Whately", "Whitman", "Wilbraham",
    "Williamsburg", "Williamstown", "Wilmington", "Winchendon", "Winchester", "Windsor", "Winthrop",
    "Woburn", "Worcester", "Worthington", "Wrentham", "Yarmouth"
  ];

  constructor(private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private findFormHouseService: FindFormHouseService,
    public alertService: AlertService,
    public dialog: Dialog,
    public stepNavigationService: StepNavigationService,
  ) {
  }

  ngOnInit(): void {
    this.init();
    this.form.valueChanges.subscribe(val => {
      const minRaw = val.step1.minPrice || '';
      const maxRaw = val.step1.maxPrice || '';

      this.minValue = Number(minRaw.replace(/[^0-9]/g, ''));

      if (maxRaw.includes('+')) {
        this.maxValue = this.sliderMaxValue;
      } else {
        this.maxValue = Number(maxRaw.replace(/[^0-9]/g, ''));
      }
    });

    this.form.get('step6.MustToHaves')?.valueChanges.subscribe((values: string[]) => {
      this.showMustOtherInput = values.includes('00'); // '00' = Others
    });

    this.form.get('step7.NiceToHaves')?.valueChanges.subscribe((values: string[]) => {
      this.showNiceOtherInput = values.includes('00'); // '00' = Others
    });

    this.form.get('step6.NewMustOptions')?.valueChanges.subscribe((values: string[]) => {
      this.hasSameOption = false;
    });

    this.form.get('step7.NewNiceOptions')?.valueChanges.subscribe((values: string[]) => {
      this.hasSameOption = false;
    });

  }

  init() {
    this.form = this.fb.group({
      step1: this.fb.group({
        minPrice: [this.convertFormatToString(this.minValue.toString()), Validators.required],
        maxPrice: [this.convertFormatToString(this.maxValue.toString()), Validators.required],
      }),
      step2: this.fb.group({
        HomeTypes: ['', Validators.required],
      }),
      step3: this.fb.group({
        BuyingTimeframe: ['', Validators.required],
      }),
      step4: this.fb.group({
        WantToLiveIn: ['', Validators.required],
      }),
      step5: this.fb.group({
        Bedrooms: ['', Validators.required],
        Bathrooms: ['', Validators.required],
      }),
      step6: this.fb.group({
        MustToHaves: [[], Validators.required],
        NewMustOptions: [],
      }),
      step7: this.fb.group({
        NiceToHaves: [[], Validators.required],
        NewNiceOptions: [],
      }),
      step8: this.fb.group({
        Name: [this.authService.getUserName(), Validators.required],
        PhoneNumber: [this.authService.getPhoneNumber(), Validators.required],
        Email: [this.authService.getEmail(), [Validators.required, Validators.email]],
        ReferralSource: ['', Validators.required],
        ReferralSourceOther: [''],
        ProvidedRegister: [Boolean]
      }),
    });
  }

  onPhoneInput(event: any): void {
    let digits = event.target.value.replace(/\D/g, '').slice(0, 10);
    let formatted = '';

    if (digits.length > 0) formatted += '(' + digits.slice(0, 3);
    if (digits.length >= 3) formatted += ') ' + digits.slice(3, 6);
    if (digits.length >= 6) formatted += '-' + digits.slice(6, 10);

    this.formattedPhone = formatted;


    event.target.value = formatted;
  }

  nextStep() {
    let currentFormGroup = this.stepNavigationService.getStepGroup(this.form, this.currentStep)!;
    if (!currentFormGroup.valid) {
      currentFormGroup.markAllAsTouched();
      this.alertService.openRequiredFieldAlert();
      return;
    }

    if (this.currentStep === this.totalSteps || this.currentStep === 10) {

      this.saveForm();
    } else {
      if (this.currentStep === 6 && this.form.get('step6.NewMustOptions')?.value != null && this.form.get('step6.NewMustOptions')?.value.trim().length > 0) {
        this.addHaveOption('step6.MustToHaves');
      }

      if (this.currentStep === 7 && this.form.get('step7.NewNiceOptions')?.value != null && this.form.get('step7.NewNiceOptions')?.value.trim().length > 0) {
        this.addHaveOption('step7.NiceToHaves');
      }

      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep() {
    this.currentStep--;
  }

  get progress() {
    return ((this.currentStep) / this.totalSteps) * 100;
  }

  getNiceToHaveOptions() {
    const selectedMusts = this.form.get('step6.MustToHaves')?.value || [];
    return this.niceHaveOptions.filter(option => !selectedMusts.includes(option.value));
  }

  addHaveOption(formKey: string): void {
    const isMust = formKey === 'step6.MustToHaves';
    const inputKey = isMust ? 'step6.NewMustOptions' : 'step7.NewNiceOptions';
    const optionsList = isMust ? this.mustHaveOptions : this.niceHaveOptions;

    const inputValue = this.form.get(inputKey)?.value?.trim().toLowerCase();
    if (!inputValue) return;

    const alreadyExists = optionsList.some(opt => opt.label.toLowerCase() === inputValue);
    if (!alreadyExists) {
      optionsList.push({ label: inputValue, img: "", value: inputValue });

      const current = this.form.get(formKey)?.value || [];
      if (!current.includes(inputValue)) {
        setTimeout(() => {
          this.form.get(formKey)?.setValue([...current, inputValue]);
          this.cdr.detectChanges();
        });
      }

      this.form.get(inputKey)?.setValue('');
    } else {
      this.hasSameOption = true;
    }
  }

  convertFormatToString(input: string | number): string {
    const numeric = typeof input === 'string' ? input.replace(/[^0-9]/g, '') : input.toString();
    const numValue = parseInt(numeric, 10);

    if (numValue >= this.sliderMaxValue) {
      return this.maxSliderPriceStr;
    }

    return `$${numValue.toLocaleString()}`;
  }

  onSliderChange(): void {
    this.form.patchValue({
      step1: {
        minPrice: this.convertFormatToString(this.minValue),
        maxPrice: this.convertFormatToString(this.maxValue),
      }
    }, { emitEvent: false });
  }

  onMaxPriceKeyDown(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
    const isControlKey = allowedKeys.includes(event.key);
    const isNumber = /^\d$/.test(event.key);

    const input = event.target as HTMLInputElement;

    const plusIndex = input.value.indexOf('+');
    if (plusIndex !== -1 && input.selectionStart !== null && input.selectionStart > plusIndex) {
      event.preventDefault();
      return;
    }

    if (!isNumber && !isControlKey) {
      event.preventDefault();
    }
  }

  onMaxPriceInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let raw = input.value;

    let numeric = Number(raw.replace(/[^0-9]/g, ''));

    if (numeric >= this.sliderMaxValue) {
      input.value = '$' + this.sliderMaxValue.toLocaleString() + '+';
      this.form.get('step1.maxPrice')?.setValue(input.value, { emitEvent: false });
      return;
    }

    // Normal format
    if (!isNaN(numeric)) {
      input.value = '$' + numeric.toLocaleString();
      this.form.get('step1.maxPrice')?.setValue(input.value, { emitEvent: false });
    }
  }

  getFormValue(key: string) {
    return this.form.get(key)?.value;
  }

  saveForm() {
    if (this.form.valid) {
      {
        let model: FindFormHouseRequest = {
          MinPrice: Number(this.getFormValue("step1.minPrice").slice(1).replace(",", '')),
          MaxPrice: Number(this.getFormValue("step1.maxPrice").slice(1).replace(",", '')),
          HomeTypeKeys: this.getFormValue("step2.HomeTypes"),
          BuyingTimeframeKey: this.getFormValue("step3.BuyingTimeframe").toString(),
          WantToLiveInKeys: this.getFormValue("step4.WantToLiveIn").map((x: { value: string; }) => x.value),
          BedroomCountKey: this.getFormValue("step5.Bedrooms"),
          BathroomCountKey: this.getFormValue("step5.Bathrooms"),
          MustToHaveKeys: this.getFormValue("step6.MustToHaves"),
          NewMustOptions: this.getFormValue("step6.NewMustOptions"),
          NiceToHaveKeys: this.getFormValue("step7.NiceToHaves"),
          NewNiceOptions: this.getFormValue("step7.NewNiceOptions"),
          Name: this.getFormValue("step8.Name"),
          Email: this.getFormValue("step8.Email"),
          PhoneNumber: this.getFormValue("step8.PhoneNumber"),
          ReferralSourceKey: this.getFormValue("step8.ReferralSource"),
          ReferralSourceOther: this.getFormValue("step8.ReferralSourceOther"),
          IsProvidedRegister: this.getFormValue("step8.ProvidedRegister"),
        };
        this.findFormHouseService.addFindHouseForm(model).pipe(this.loader.save.track()).subscribe((res) => {

          if (res.Success) {
            this.dialog.open(ThankYouFindHomeComponent, {
              width: '80%',
              disableClose: true
            });
            this.form.reset();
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
}
