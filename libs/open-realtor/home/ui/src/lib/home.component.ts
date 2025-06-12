import { AuthService } from '@open-realtor/login/data-access';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SwiperService } from '@open-realtor/shared/services/swiper';
import { Lightbox } from 'ngx-lightbox';
import * as Aos from 'aos';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styles: [`
    .bg-wrapper-special{
    display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: white;
      padding: 40px;
      border-radius: 20px;
      margin: 50px auto;
      max-width: 1000px;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);}.ai-try-title{    font-size: larger;color: #c7c6c6;}.p-15{padding:15px;}.fs-30{font-size:30px}
      .fa-arrow-circle-up{color:#0082E6}
    `],
})
export class HomeComponent {

  albums = [
    { src: 'assets/images/listing/img_large_01.jpg', caption: 'Blueberry villa', thumb: '' },
    { src: 'assets/images/listing/img_large_02.jpg', caption: 'Blueberry villa', thumb: '' },
    { src: 'assets/images/listing/img_large_03.jpg', caption: 'Blueberry villa', thumb: '' },
    { src: 'assets/images/listing/img_large_04.jpg', caption: 'Blueberry villa', thumb: '' },
    { src: 'assets/images/listing/img_large_05.jpg', caption: 'Blueberry villa', thumb: '' },
    { src: 'assets/images/listing/img_large_06.jpg', caption: 'Blueberry villa', thumb: '' },
  ];

  properties = [
    { title: 'Blueberry villa', position: 'FOR RENT', address: 'Mirpur 10, Stadium dhaka 1208', sqft: 1780, beds: 3, baths: 2, price: 34900, link: '/listing_details_04', image: 'assets/images/listing/img_13.jpg' },
    { title: 'White House villa', position: 'FOR SELL', address: 'California link road, ca, usa', sqft: 2340, beds: 4, baths: 3, price: 28100, link: '/listing_details_04', image: 'assets/images/listing/img_14.jpg' },
    { title: 'Luxury villa in Dal lake', position: 'FOR SELL', address: 'Mirpur 10, Stadium', sqft: 1857, beds: 3, baths: 1, price: 42500, link: '/listing_details_04', image: 'assets/images/listing/img_15.jpg' },
    { title: 'South Sun House', position: 'FOR RENT', address: 'Mirpur 10, Stadium', sqft: 2340, beds: 4, baths: 3, price: 55500, link: '/listing_details_04', image: 'assets/images/listing/img_16.jpg' },
    { title: 'Blueberry villa', position: 'FOR RENT', address: 'Mirpur 10, Stadium dhaka 1208', sqft: 1780, beds: 3, baths: 2, price: 34900, link: '/listing_details_04', image: 'assets/images/listing/img_14.jpg' },
    { title: 'White House villa', position: 'FOR SELL', address: 'California link road, ca, usa', sqft: 2340, beds: 4, baths: 3, price: 28100, link: '/listing_details_04', image: 'assets/images/listing/img_15.jpg' },
    { title: 'Luxury villa in Dal lake', position: 'FOR RENT', address: 'Mirpur 10, Stadium', sqft: 1857, beds: 3, baths: 1, price: 42500, link: '/listing_details_04', image: 'assets/images/listing/img_16.jpg' },
    { title: 'South Sun House', position: 'FOR SELL', address: 'Mirpur 10, Stadium', sqft: 2340, beds: 4, baths: 3, price: 55500, link: '/listing_details_04', image: 'assets/images/listing/img_14.jpg' },
  ];



  mapPins = [
    { country: 'Massachusetts', address: 'USA', flag: 'assets/images/logo/flag_01.png' }
  ];

  countryLists = [
    { title: 'Operational', countries: ['Massachusetts'] },
    { title: 'Underway', countries: ['Connecticut', 'New Jersey'] },
    {
      title: 'Massachusetts', countries: ['Amherst', 'Barnstable', 'Beverly', 'Boston', 'Braintree', 'Brookline', 'Cambridge', 'Chicopee', 'Everett', 'Falmouth', 'Haverhill', 'Holyoke', 'Lawrence', 'Lowell',]
    },
    {
      title: 'Massachusetts', countries: ['Lynn', 'Malden', 'Medford', 'Newton', 'Northampton', 'Peabody', 'Plymouth', 'Quincy', 'Salem', 'Somerville', 'Springfield', 'Waltham', 'Weymouth', 'Worcester']
    },
  ];

  categories = [
    { link: '/listing_01', icon: 'assets/images/icon/icon_15.svg', label: 'Shopping Mall' },
    { link: '/listing_01', icon: 'assets/images/icon/icon_16.svg', label: 'Apartments' },
    { link: '/listing_01', icon: 'assets/images/icon/icon_17.svg', label: 'Villa' },
    { link: '/listing_01', icon: 'assets/images/icon/icon_18.svg', label: 'Industry' },
    { link: '/listing_01', icon: 'assets/images/icon/icon_19.svg', label: 'Office' },
    { link: '/listing_01', icon: 'assets/images/icon/icon_20.svg', label: 'Medical' },
    { link: '/listing_01', icon: 'assets/images/icon/icon_21.svg', label: 'House' },
    { link: '/listing_01', icon: 'assets/images/icon/icon_22.svg', label: 'Loft' },
  ];

  logoImages = [
    'assets/images/logo/p_logo_07.png', 'assets/images/logo/p_logo_08.png', 'assets/images/logo/p_logo_09.png',
    'assets/images/logo/p_logo_10.png', 'assets/images/logo/p_logo_11.png', 'assets/images/logo/p_logo_12.png',
  ];

  cards = [
    { icon: 'assets/images/icon/icon_23.svg', title: 'Tell Us your dream house', description: 'Answer a few simple questions. Our AI matches you with homes that fit your lifestyle, budget, and goals.', aosDelay: 0 },
    { icon: 'assets/images/icon/icon_24.svg', title: 'Make a Smarter Offer', description: 'Our system guides you through making an AI-optimized offer. Need help? Licensed support is just a tap away.', aosDelay: 100 },
    { icon: 'assets/images/icon/icon_25.svg', title: 'Close With Confidence', description: 'Step-by-step guidance and follow-up for the entire process to close the deal.', aosDelay: 200 },
  ];

  features = [
    { icon: 'assets/images/icon/icon_26.svg', title: 'Pre-populate', description: "Based on your offer details, Opentrue pre-fills key dates and terms to help you move faster — but you're always in control and can edit as needed." },
    { icon: 'assets/images/icon/icon_27.svg', title: 'Smart Calculation', description: 'Automatically calculate deposit, mortgage, and financing numbers based on your purchase price. Everything is editable, but we help you start smart.' },
    { icon: 'assets/images/icon/icon_28.svg', title: 'Expert Review', description: 'Before your offer is submitted, a licensed real estate expert can review it and provide feedback — for extra confidence.' },
       { icon: 'assets/images/icon/icon_26.svg', title: 'Knowledge & Best Practices', description: "We provide clear, up-to-date guidance on every part of the home buying process — so you always know what’s next." },
    { icon: 'assets/images/icon/icon_27.svg', title: 'Task List & Process Tracker', description: 'Never miss a step. We assign tasks, track progress, and send follow-up alerts to guide you all the way to closing.' },
    { icon: 'assets/images/icon/icon_28.svg', title: 'Technical Support', description: 'Have questions or need help? Our support team is available to make sure your experience is smooth from offer to close.' },
  ];

  options = [
    { value: '1', label: 'Buy Apartments' }, { value: '2', label: 'Rent Condos' }, { value: '3', label: 'Sell Houses' },
  ];

  location = [
    { value: '1', label: 'Dhanmondi, Dhaka' }, { value: '2', label: 'Acapulco, Mexico' }, { value: '3', label: 'Berlin, Germany' },
  ];

  range = [
    { value: '1', label: '$10,000 - $200,000' }, { value: '2', label: '$200,000 - $300,000' }, { value: '3', label: '$300,000 - $400,000' },
  ];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private lightbox: Lightbox,
    private swiperService: SwiperService,
    public authService: AuthService) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) Aos.init({ duration: 800, easing: 'ease', once: true });
  }

  ngAfterViewInit(): void {
    this.swiperService.initSwiper('.swiper-container', 1, 20, 3000, 1, 2, 3);
  }

  openLightbox(): void { this.lightbox.open(this.albums); }
  closeLightbox(): void { this.lightbox.close(); }
}