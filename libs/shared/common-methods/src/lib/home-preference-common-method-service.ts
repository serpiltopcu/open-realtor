import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  AuthService,
  GetProfileResponse,
} from '@open-realtor/login/data-access';
import { Options } from '@angular-slider/ngx-slider';
import { FindFormHouseRequest } from '@open-realtor/find-house-form/data-access';

import {
  GetHomePreferenceDataResponseModel,
  GetHomePreferenceDetailResponseModel,
} from '@open-realtor/home-preferences/data-access';

@Injectable({
  providedIn: 'root',
})
export class HomePreferenceCommonMethodService {
  constructor(private fb: FormBuilder, private authService: AuthService) {}

  maxSliderPriceStr = '$2,000,000+';
  minValue = 0;
  maxValue = 500000;
  sliderMaxValue = 2000000;

  sliderOptions: Options = {
    floor: 0,
    ceil: this.sliderMaxValue,
    step: 1000,
    translate: (value: number): string => {
      if (value === this.sliderMaxValue) {
        return this.maxSliderPriceStr;
      }
      return `$${value.toLocaleString()}`;
    },
  };

  homeTypeOptions = [
    { label: 'House', img: 'assets/images/find-house/house.png', value: '1' },
    {
      label: 'Condo/Co-op',
      img: 'assets/images/find-house/condo.png',
      value: '2',
    },
    {
      label: 'Townhome',
      img: 'assets/images/find-house/townhouse.png',
      value: '3',
    },
    { label: 'Lot/Land', img: 'assets/images/find-house/land.png', value: '4' },
    {
      label: 'Multi-family',
      img: 'assets/images/find-house/multifamily.png',
      value: '5',
    },
    {
      label: 'Manufactured',
      img: 'assets/images/find-house/manufactured.png',
      value: '5',
    },
  ];

  mustNiceHaveOptions = [
    {
      label: 'Garage',
      img: 'assets/images/find-house/FindHome-garage.png',
      value: '01',
    },
    {
      label: 'Pool',
      img: 'assets/images/find-house/FindHome-pool.png',
      value: '02',
    },
    {
      label: 'Outdoor Space',
      img: 'assets/images/find-house/FindHome-outdoor.png',
      value: '03',
    },
    {
      label: 'View',
      img: 'assets/images/find-house/FindHome-View.png',
      value: '04',
    },
    {
      label: 'Central Air',
      img: 'assets/images/find-house/FindHome-AC.png',
      value: '05',
    },
    {
      label: 'Finished Basement',
      img: 'assets/images/find-house/FindHome-basement.png',
      value: '06',
    },
    {
      label: 'Open Floor Plan',
      img: 'assets/images/find-house/FindHome-open-floor.png',
      value: '07',
    },
    {
      label: 'Patio/Porch',
      img: 'assets/images/find-house/FindHome-porch.png',
      value: '08',
    },
    {
      label: 'Large Kitchen',
      img: 'assets/images/find-house/FindHome-kitchen.png',
      value: '09',
    },
    {
      label: 'Hardwood Floor',
      img: 'assets/images/find-house/FindHome-hardwood.png',
      value: '010',
    },
    {
      label: 'Good School District',
      img: 'assets/images/find-house/FindHome-School.png',
      value: '011',
    },
    {
      label: 'Home Office',
      img: 'assets/images/find-house/FindHome-home-office.png',
      value: '012',
    },
    {
      label: 'Fenced Backyard',
      img: 'assets/images/find-house/FindHome-backyard.png',
      value: '013',
    },
    {
      label: 'Fireplace',
      img: 'assets/images/find-house/FindHome-fireplace.png',
      value: '014',
    },
    {
      label: 'Recently Built',
      img: 'assets/images/find-house/Findhome-recent-built.png',
      value: '015',
    },
    {
      label: 'No HOA',
      img: 'assets/images/find-house/FindHome-no-HOA.png',
      value: '016',
    },
  ];

  allTowns: string[] = [
    'Abington',
    'Acton',
    'Acushnet',
    'Adams',
    'Agawam',
    'Alford',
    'Amesbury',
    'Amherst',
    'Andover',
    'Arlington',
    'Ashburnham',
    'Ashby',
    'Ashfield',
    'Ashland',
    'Athol',
    'Attleboro',
    'Auburn',
    'Avon',
    'Ayer',
    'Barnstable',
    'Barre',
    'Becket',
    'Bedford',
    'Belchertown',
    'Bellingham',
    'Belmont',
    'Berkley',
    'Berlin',
    'Bernardston',
    'Beverly',
    'Billerica',
    'Blackstone',
    'Blandford',
    'Bolton',
    'Boston',
    'Bourne',
    'Boxborough',
    'Boxford',
    'Boylston',
    'Braintree',
    'Brewster',
    'Bridgewater',
    'Brimfield',
    'Brockton',
    'Brookfield',
    'Brookline',
    'Buckland',
    'Burlington',
    'Cambridge',
    'Canton',
    'Carlisle',
    'Carver',
    'Charlemont',
    'Charlton',
    'Chatham',
    'Chelmsford',
    'Chelsea',
    'Cheshire',
    'Chester',
    'Chesterfield',
    'Chicopee',
    'Chilmark',
    'Clarksburg',
    'Clinton',
    'Cohasset',
    'Colrain',
    'Concord',
    'Conway',
    'Cummington',
    'Dalton',
    'Danvers',
    'Dartmouth',
    'Dedham',
    'Deerfield',
    'Dennis',
    'Dighton',
    'Douglas',
    'Dover',
    'Dracut',
    'Dudley',
    'Dunstable',
    'Duxbury',
    'East Bridgewater',
    'East Brookfield',
    'East Longmeadow',
    'Eastham',
    'Easthampton',
    'Easton',
    'Edgartown',
    'Egremont',
    'Erving',
    'Essex',
    'Everett',
    'Fairhaven',
    'Fall River',
    'Falmouth',
    'Fitchburg',
    'Florida',
    'Foxborough',
    'Framingham',
    'Franklin',
    'Freetown',
    'Gardner',
    'Georgetown',
    'Gill',
    'Gloucester',
    'Goshen',
    'Gosnold',
    'Grafton',
    'Granby',
    'Granville',
    'Great Barrington',
    'Greenfield',
    'Groton',
    'Groveland',
    'Hadley',
    'Halifax',
    'Hamilton',
    'Hampden',
    'Hancock',
    'Hanover',
    'Hanson',
    'Hardwick',
    'Harvard',
    'Harwich',
    'Hatfield',
    'Haverhill',
    'Hawley',
    'Heath',
    'Hingham',
    'Hinsdale',
    'Holbrook',
    'Holden',
    'Holland',
    'Holliston',
    'Holyoke',
    'Hopedale',
    'Hopkinton',
    'Hubbardston',
    'Hudson',
    'Hull',
    'Huntington',
    'Ipswich',
    'Kingston',
    'Lakeville',
    'Lancaster',
    'Lanesborough',
    'Lawrence',
    'Lee',
    'Leicester',
    'Lenox',
    'Leominster',
    'Leverett',
    'Lexington',
    'Leyden',
    'Lincoln',
    'Littleton',
    'Longmeadow',
    'Lowell',
    'Ludlow',
    'Lunenburg',
    'Lynn',
    'Lynnfield',
    'Malden',
    'Manchester-by-the-Sea',
    'Mansfield',
    'Marblehead',
    'Marion',
    'Marlborough',
    'Marshfield',
    'Mashpee',
    'Mattapoisett',
    'Maynard',
    'Medfield',
    'Medford',
    'Medway',
    'Melrose',
    'Mendon',
    'Merrimac',
    'Methuen',
    'Middleborough',
    'Middlefield',
    'Middleton',
    'Milford',
    'Millbury',
    'Millis',
    'Millville',
    'Milton',
    'Monroe',
    'Monson',
    'Montague',
    'Monterey',
    'Montgomery',
    'Mount Washington',
    'Nahant',
    'Nantucket',
    'Natick',
    'Needham',
    'New Ashford',
    'New Bedford',
    'New Braintree',
    'New Marlborough',
    'New Salem',
    'Newbury',
    'Newburyport',
    'Newton',
    'Norfolk',
    'North Adams',
    'North Andover',
    'North Attleborough',
    'North Brookfield',
    'North Reading',
    'Northampton',
    'Northborough',
    'Northbridge',
    'Northfield',
    'Norton',
    'Norwell',
    'Norwood',
    'Oak Bluffs',
    'Oakham',
    'Orange',
    'Orleans',
    'Otis',
    'Oxford',
    'Palmer',
    'Paxton',
    'Peabody',
    'Pelham',
    'Pembroke',
    'Pepperell',
    'Peru',
    'Petersham',
    'Phillipston',
    'Pittsfield',
    'Plainfield',
    'Plainville',
    'Plymouth',
    'Plympton',
    'Princeton',
    'Provincetown',
    'Quincy',
    'Randolph',
    'Raynham',
    'Reading',
    'Rehoboth',
    'Revere',
    'Richmond',
    'Rochester',
    'Rockland',
    'Rockport',
    'Rowe',
    'Rowley',
    'Royalston',
    'Russell',
    'Rutland',
    'Salem',
    'Salisbury',
    'Sandisfield',
    'Sandwich',
    'Saugus',
    'Savoy',
    'Scituate',
    'Seekonk',
    'Sharon',
    'Sheffield',
    'Shelburne',
    'Sherborn',
    'Shirley',
    'Shrewsbury',
    'Shutesbury',
    'Somerset',
    'Somerville',
    'South Hadley',
    'Southampton',
    'Southborough',
    'Southbridge',
    'Southwick',
    'Spencer',
    'Springfield',
    'Sterling',
    'Stockbridge',
    'Stoneham',
    'Stoughton',
    'Stow',
    'Sturbridge',
    'Sudbury',
    'Sunderland',
    'Sutton',
    'Swampscott',
    'Swansea',
    'Taunton',
    'Templeton',
    'Tewksbury',
    'Tisbury',
    'Tolland',
    'Topsfield',
    'Townsend',
    'Truro',
    'Tyngsborough',
    'Tyringham',
    'Upton',
    'Uxbridge',
    'Wakefield',
    'Wales',
    'Walpole',
    'Waltham',
    'Ware',
    'Wareham',
    'Warren',
    'Warwick',
    'Washington',
    'Watertown',
    'Wayland',
    'Webster',
    'Wellesley',
    'Wellfleet',
    'Wendell',
    'West Boylston',
    'West Bridgewater',
    'West Brookfield',
    'West Newbury',
    'West Springfield',
    'West Stockbridge',
    'West Tisbury',
    'Westborough',
    'Westfield',
    'Westford',
    'Westhampton',
    'Westminster',
    'Weston',
    'Westport',
    'Westwood',
    'Weymouth',
    'Whately',
    'Whitman',
    'Wilbraham',
    'Williamsburg',
    'Williamstown',
    'Wilmington',
    'Winchendon',
    'Winchester',
    'Windsor',
    'Winthrop',
    'Woburn',
    'Worcester',
    'Worthington',
    'Wrentham',
    'Yarmouth',
  ];

  buyingTimeFrameOptions = [
    {
      label: "I'm just exploring",
      value: '00',
    },
    {
      label: 'Within a month',
      value: '01',
    },
    {
      label: '1-3 months',
      value: '02',
    },
    {
      label: '3-6 months',
      value: '03',
    },
    {
      label: '6-12 months',
      value: '04',
    },
    {
      label: '12+ months',
      value: '05',
    },
  ];

  userProfile: GetProfileResponse | null = null;

  onMaxPriceKeyDown(event: KeyboardEvent): void {
    const allowedKeys = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'Tab',
    ];
    const isControlKey = allowedKeys.includes(event.key);
    const isNumber = /^\d$/.test(event.key);

    const input = event.target as HTMLInputElement;

    const plusIndex = input.value.indexOf('+');
    if (
      plusIndex !== -1 &&
      input.selectionStart !== null &&
      input.selectionStart > plusIndex
    ) {
      event.preventDefault();
      return;
    }

    if (!isNumber && !isControlKey) {
      event.preventDefault();
    }
  }

  onPhoneInput(event: any): string {
    let digits = event.target.value.replace(/\D/g, '').slice(0, 10);
    let formatted = '';

    if (digits.length > 0) formatted += '(' + digits.slice(0, 3);
    if (digits.length >= 3) formatted += ') ' + digits.slice(3, 6);
    if (digits.length >= 6) formatted += '-' + digits.slice(6, 10);

    event.target.value = formatted;
    return formatted;
  }

  getUserProfile(fb: FormGroup): void {
    if (this.authService.isAuthenticated) {
      this.authService.getUserProfile().subscribe((res) => {
        if (res.Success) {
          this.userProfile = res.Result;
          fb.get('step8')?.patchValue({
            Name: `${this.userProfile!.FirstName} ${
              this.userProfile!.LastName
            }`,
            PhoneNumber: this.userProfile?.PhoneNumber,
            Email: this.userProfile?.Email,
          });
        }
      });
    }
  }

  convertFormatToString(input: string | number): string {
    const numeric =
      typeof input === 'string'
        ? input.replace(/[^0-9]/g, '')
        : input.toString();
    const numValue = parseInt(numeric, 10);

    if (numValue >= this.sliderMaxValue) {
      return this.maxSliderPriceStr;
    }

    return `$${numValue.toLocaleString()}`;
  }

  init(): FormGroup {
    const form = this.fb.group({
      step1: this.fb.group({
        minPrice: [
          this.convertFormatToString(this.minValue.toString()),
          Validators.required,
        ],
        maxPrice: [
          this.convertFormatToString(this.maxValue.toString()),
          Validators.required,
        ],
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
        Name: [null,
          Validators.required,
        ],
        PhoneNumber: [null, Validators.required],
        Email: [
          null,
          [Validators.required, Validators.email],
        ],
        ReferralSource: ['', Validators.required],
        ReferralSourceOther: [''],
        ProvidedRegister: [Boolean],
      }),
    });

    this.getUserProfile(form);

    return form;
  }

  initPatch(arg: GetHomePreferenceDataResponseModel): FormGroup {
    const form = this.fb.group({
      step1: this.fb.group({
        minPrice: [
          this.convertFormatToString(arg.MinPrice),
          Validators.required,
        ],
        maxPrice: [
          this.convertFormatToString(arg.MaxPrice),
          Validators.required,
        ],
      }),
      step2: this.fb.group({
        HomeTypes: [arg.HomeTypes, Validators.required],
      }),
      step3: this.fb.group({
        BuyingTimeframe: [arg.BuyingTimeframe, Validators.required],
      }),
      step4: this.fb.group({
        WantToLiveIn: [[], Validators.required],
      }),
      step5: this.fb.group({
        Bedrooms: [arg.BedroomCount, Validators.required],
        Bathrooms: [arg.BathroomCount, Validators.required],
      }),
      step6: this.fb.group({
        MustToHaves: [arg.MustToHaves, Validators.required],
        NewMustOptions: [],
      }),
      step7: this.fb.group({
        NiceToHaves: [arg.NiceToHaves, Validators.required],
        NewNiceOptions: [],
      }),
    });

    return form;
  }

  convertStringPrice(price: string): number {
    return Number(price.replace(/[$,]/g, ''));
  }

  getNiceToHaveOptions(form: FormGroup, niceHaveOptions: any[]) {
    const selectedMusts = form.get('step6.MustToHaves')?.value || [];
    return niceHaveOptions.filter(
      (option) => !selectedMusts.includes(option.value)
    );
  }

  onMaxPriceInput(event: Event): string {
    const input = event.target as HTMLInputElement;
    let raw = input.value;

    let numeric = Number(raw.replace(/[^0-9]/g, ''));

    if (numeric >= this.sliderMaxValue) {
      input.value = '$' + this.sliderMaxValue.toLocaleString() + '+';

      return input.value;
    }

    if (!isNaN(numeric)) {
      return '$' + numeric.toLocaleString();
    }
    return '0';
  }

  getFormValue(form: FormGroup, key: string) {
    return form.get(key)?.value;
  }

  findMustAndNiceHaves(havesFromForm: string[]): string[] {
    return havesFromForm.filter((val) =>
      this.mustNiceHaveOptions.some((opt) => opt.value === val)
    );
  }

  getModelForSave(
    form: FormGroup,
    newAddedMustOptions: string[],
    newAddedNiceOptions: string[]
  ): FindFormHouseRequest {
    let model: FindFormHouseRequest = {
      MinPrice: this.convertStringPrice(
        this.getFormValue(form, 'step1.minPrice')
      ),
      MaxPrice: this.convertStringPrice(
        this.getFormValue(form, 'step1.maxPrice')
      ),
      HomeTypeKeys: this.getFormValue(form, 'step2.HomeTypes'),
      BuyingTimeframeKey: this.getFormValue(
        form,
        'step3.BuyingTimeframe'
      ).toString(),
      WantToLiveInKeys: this.getFormValue(form, 'step4.WantToLiveIn').map(
        (x: { value: string }) => x.value
      ),
      BedroomCountKey: this.getFormValue(form, 'step5.Bedrooms'),
      BathroomCountKey: this.getFormValue(form, 'step5.Bathrooms'),
      MustToHaveKeys: this.getFormValue(form, 'step6.MustToHaves').filter(
        (m: string) => !newAddedMustOptions.includes(m) && m !== '00'
      ),
      NewMustOptions: newAddedMustOptions,
      NiceToHaveKeys: this.getFormValue(form, 'step7.NiceToHaves').filter(
        (m: string) => !newAddedNiceOptions.includes(m) && m !== '00'
      ),
      NewNiceOptions: newAddedNiceOptions,
      Name: this.getFormValue(form, 'step8.Name'),
      Email: this.getFormValue(form, 'step8.Email'),
      PhoneNumber: this.getFormValue(form, 'step8.PhoneNumber'),
      ReferralSourceKey: this.getFormValue(form, 'step8.ReferralSource'),
      ReferralSourceOther: this.getFormValue(form, 'step8.ReferralSourceOther'),
      IsProvidedRegister: this.getFormValue(form, 'step8.ProvidedRegister'),
    };

    return model;
  }
}
