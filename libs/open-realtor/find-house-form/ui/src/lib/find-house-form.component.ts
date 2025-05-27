import { Options } from '@angular-slider/ngx-slider';
import { Component, OnInit, ViewChild, } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatChipInputEvent, MatChipListbox } from '@angular/material/chips';
import { ENTER, COMMA } from '@angular/cdk/keycodes';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { map, Observable, startWith } from 'rxjs';
import { ThankYouFindHomeComponent } from './thank-you-find-home/thank-you-find-home.component';
import { Dialog } from '@angular/cdk/dialog';
@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
  styles: [`::ng-deep .ngx-slider .ngx-slider-selection{background:#000!important}::ng-deep .ngx-slider .ngx-slider-pointer{background-color:#000!important}.card-style-five>img{width:50px;height:50px;}.option-box{padding:20px;border:2px solid #ccc;border-radius:8px;cursor:pointer;text-align:center;user-select:none;transition:.2s}.card-style-four:hover,.option-box:hover{border-color:#000}.card-style-four.selected,.option-box.selected{border-color:#000;background-color:rgba(0,0,0,.14)}.card-style-four{padding:4px 18px;background:#fff;border:1px solid #e1e1e1;border-radius:30px;margin-left:1%;min-width:10%}@media (max-width:768px){.img-gallery{aspect-ratio:4/3}}@media (min-width:769px){.img-gallery{aspect-ratio:16/9}} .icon-img{width: 30px;height: 30px;}`]
})
export class FindHouseFormComponent implements OnInit {
  currentStep = 1;
  totalSteps = 8;
  minValue = 0;
  maxValue = 500000;
  form!: FormGroup;

  sliderOptions: Options = {
   floor: 0,
    ceil: 2000000,
    step: 1000,
    translate: (value: number): string => {
      if (value === 2000000) {
        return '$2,000,000+';
      }
      return `$${value.toLocaleString()}`;
    }
  };
  selectedOptions: number[] = [];

  mustHaveOptions = [
    { label: 'Garage', img: 'assets/images/find-house/FindHome-garage.png', val: '1' },
    { label: 'Pool', img: 'assets/images/find-house/FindHome-pool.png', val: '2' },
    { label: 'Outdoor Space', img: 'assets/images/find-house/FindHome-outdoor.png', val: '3' },
    { label: 'View', img: 'assets/images/find-house/FindHome-View.png', val: '4' },
    { label: 'Central Air', img: 'assets/images/find-house/FindHome-AC.png', val: '5' },
    { label: 'Finished Basement', img: 'assets/images/find-house/FindHome-basement.png', val: '6' },
    { label: 'Open Floor Plan', img: 'assets/images/find-house/FindHome-open-floor.png', val: '7' },
    { label: 'Patio/Porch', img: 'assets/images/find-house/FindHome-porch.png', val: '8' },
    { label: 'Large Kitchen', img: 'assets/images/find-house/FindHome-kitchen.png', val: '9' },
    { label: 'Hardwood Floor', img: 'assets/images/find-house/FindHome-hardwood.png', val: '10' },
    { label: 'Good School District', img: 'assets/images/find-house/FindHome-School.png', val: '11' },
    { label: 'Home Office', img: 'assets/images/find-house/FindHome-home-office.png', val: '12' },
    { label: 'Fenced Backyard', img: 'assets/images/find-house/FindHome-backyard.png', val: '13' },
    { label: 'Fireplace', img: 'assets/images/find-house/FindHome-fireplace.png', val: '14' },
    { label: 'Recently Built', img: 'assets/images/find-house/Findhome-recent-built.png', val: '15' },
    { label: 'No HOA', img: 'assets/images/find-house/FindHome-no-HOA.png', val: '16' },
  ];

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
  filteredTowns!: Observable<string[]>;

  separatorKeysCodes: number[] = [ENTER, COMMA];
  constructor(private fb: FormBuilder,
    public alertService: AlertService,
    public dialog: Dialog
  ) {
  }

  ngOnInit(): void {
    this.init();
    this.form.valueChanges.subscribe(val => {
      this.minValue = Number(val.step1.minPrice.replace(/[^0-9]/g, ''));
      this.maxValue = Number(val.step1.maxPrice.replace(/[^0-9]/g, ''));
    });

  }

  init() {
    this.form = this.fb.group({
      step1: this.fb.group({
        minPrice: [this.convertFormatToString(this.minValue.toString()), Validators.required],
        maxPrice: [this.convertFormatToString(this.maxValue.toString()), Validators.required],
      }),
      step2: this.fb.group({
        HomeTypes: [''],
      }),
      step3: this.fb.group({
        BuyingTimeframe: ['', Validators.required],
      }),
      step4: this.fb.group({
        WantToLiveIn: [''],
      }),
      step5: this.fb.group({
        Bedrooms: [''],
        Bathrooms: [''],
      }),
      step6: this.fb.group({
        MustToHaves: ['']
      }),
      step7: this.fb.group({
        NiceToHaves: ['']
      }),
      step8: this.fb.group({
        Name: ['', Validators.required],
        Email: ['', [Validators.required, Validators.email]],
        ReferralSource: ['', Validators.required],
      }),
    })
  }

  nextStep() {
    // const check = this.check.isFormValid(
    //   this.offerForm,
    //   'Please fill all required fields.'
    // );
    // if (!check) return;
    // if (this.form.valid) {
    if (this.currentStep === this.totalSteps || this.currentStep === 10) {

      this.saveForm();
    } else {
      this.currentStep++;

    }
  }

  saveForm() {
    const formData = this.form.value;
    console.log('Form Data:', formData);
    this.dialog.open(ThankYouFindHomeComponent, {
      width: '80%',
      disableClose: false,
    });
  }


  prevStep() {
    this.currentStep--;
  }

  get progress() {
    return ((this.currentStep - 1) / this.totalSteps) * 100;
  }

  getNiceToHaveOptions() {
    const selectedMusts = this.form.get('step6.MustToHaves')?.value || [];
    return this.mustHaveOptions.filter(option => !selectedMusts.includes(option.label));
  }

  convertFormatToString(input: string) {
    const numericValue = input.replace(/[^0-9]/g, '');
    return `$${numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  }

  onSliderChange(): void {
    this.form.patchValue({
      step1: {
        minPrice: this.convertFormatToString(this.minValue.toString()),
        maxPrice: this.convertFormatToString(this.maxValue.toString())
      }
    }, { emitEvent: false });
  }

}
