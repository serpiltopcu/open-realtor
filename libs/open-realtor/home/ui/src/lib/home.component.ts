import { AuthService } from '@open-realtor/login/data-access';
import { AfterViewInit, Component, ElementRef, Inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SwiperService } from '@open-realtor/shared/services/swiper';
import { Lightbox } from 'ngx-lightbox';
import * as Aos from 'aos';
import { Options } from '@angular-slider/ngx-slider';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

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
      .fa-arrow-circle-up{color:#0082E6}.range-slider{justify-content: space-between;}
  
    `],
})
export class HomeComponent implements AfterViewInit, OnInit {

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
    { title: 'Underway', countries: ['Connecticut', 'New Jersey'] }
  ];


  logoImages = [
    'assets/images/logo/p_logo_07.png', 'assets/images/logo/p_logo_08.png', 'assets/images/logo/p_logo_09.png',
    'assets/images/logo/p_logo_10.png', 'assets/images/logo/p_logo_11.png', 'assets/images/logo/p_logo_12.png',
  ];
 accordionItems = [
    { id: 'OneA', title: 'What is Opentrue?', content: "Opentrue is not a traditional real estate agency. We're an AI-powered platform built to help home buyers save thousands by eliminating high commissions, sales pressure, and outdated practices. For a flat $1,500 fee, we simplify the entire home buying process — from search to close — using smart tools, transparent pricing, and optional licensed support. Opentrue is urrently available to buyers in Massachusetts." },
    { id: 'TwoA', title: 'Who is Opentrue for?', content: "<p>Opentrue is made for home buyers who want more control, clarity, and cost savings. If you're frustrated with vague advice, hidden fees, or aggressive agents — we’re for you.</p><p> First-time buyers especially benefit from our guided experience and easy-to-use tools.</p>" },
    { id: 'ThreeA', title: 'What does it cost? How do buyers save money?', content: '<p>We charge a <b>flat $1,500</b> — only after you close.</p><p>This is a fraction of the typical 3% buyer-agent commission (which could cost $15,000 on a $500K home). In most cases, sellers still cover the buyer-side fee — we keep $1,500, and the rest is <b>returned to you as a rebate.</b></p>' },
    { id: 'FourA', title: 'What if I already have a real estate agent?', content: '<p>If you’ve signed an exclusive agreement with an agent, we recommend continuing with them.</p><p>If not, Opentrue offers a more affordable, transparent, and flexible alternative — built to empower you.</p>' }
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

  marqueeText = 'Abington . Acton . Acushnet . Adams . Agawam . Alford . Amesbury . Amherst . Andover . Arlington . Ashburnham . Ashby . Ashfield . Ashland . Athol . Attleboro . Auburn . Avon . Ayer . Barnstable . Barre . Becket . Bedford . Belchertown . Bellingham . Belmont . Berkley . Berlin . Bernardston . Beverly . Billerica . Blackstone . Blandford . Bolton . Boston . Bourne . Boxborough . Boxford . Boylston . Braintree . Brewster . Bridgewater . Brimfield . Brockton . Brookfield . Brookline . Buckland . Burlington . Cambridge . Canton . Carlisle . Carver . Charlemont . Charlton . Chatham . Chelmsford . Chelsea . Cheshire . Chester . Chesterfield . Chicopee . Chilmark . Clarksburg . Clinton . Cohasset . Colrain . Concord . Conway . Cummington . Dalton . Danvers . Dartmouth . Dedham . Deerfield . Dennis . Dighton . Douglas . Dover . Dracut . Dudley . Dunstable . Duxbury . East Bridgewater . East Brookfield . East Longmeadow . Eastham . Easthampton . Easton . Edgartown . Egremont . Erving . Essex . Everett . Fairhaven . Fall River . Falmouth . Fitchburg . Florida . Foxborough . Framingham . Franklin . Freetown . Gardner . Georgetown . Gill . Gloucester . Goshen . Gosnold . Grafton . Granby . Granville . Great Barrington . Greenfield . Groton . Groveland . Hadley . Halifax . Hamilton . Hampden . Hancock . Hanover . Hanson . Hardwick . Harvard . Harwich . Hatfield . Haverhill . Hawley . Heath . Hingham . Hinsdale . Holbrook . Holden . Holland . Holliston . Holyoke . Hopedale . Hopkinton . Hubbardston . Hudson . Hull . Huntington . Ipswich . Kingston . Lakeville . Lancaster . Lanesborough . Lawrence . Lee . Leicester . Lenox . Leominster . Leverett . Lexington . Leyden . Lincoln . Littleton . Longmeadow . Lowell . Ludlow . Lunenburg . Lynn . Lynnfield . Malden . Manchester-by-the-Sea . Mansfield . Marblehead . Marion . Marlborough . Marshfield . Mashpee . Mattapoisett . Maynard . Medfield . Medford . Medway . Melrose . Mendon . Merrimac . Methuen .';
  @ViewChild('slider') sliderRef!: ElementRef<HTMLInputElement>;
  homePrice: number = 500000;
  rebate: number = 15900;
  sliderOptions: Options = {
    floor: 100000,
    ceil: 2000000,
    step: 10000,
    showTicks: false,
    animate: true,
    translate: (value: number): string => `$${value.toLocaleString()}`,
    getSelectionBarColor: () => '#0d6efd',
    getPointerColor: () => '#0d6efd',
  };

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private lightbox: Lightbox,
    private sanitizer: DomSanitizer,
    private swiperService: SwiperService,
    public authService: AuthService) { }

  ngOnInit() {
    this.calculate();
    if (isPlatformBrowser(this.platformId)) Aos.init({ duration: 800, easing: 'ease', once: true });

  }
  sanitize(html: string): SafeHtml {
  return this.sanitizer.bypassSecurityTrustHtml(html);
}

  ngAfterViewInit() {
    this.swiperService.initSwiper('.swiper-container', 1, 20, 3000, 1, 2, 3);
  }

  calculateRebate(e) {
    this.homePrice = e.target.value;
    this.calculate();
  }

  calculate() {
    this.rebate = (this.homePrice * 3 / 100) - 1500;
  }

  openLightbox(): void { this.lightbox.open(this.albums); }
  closeLightbox(): void { this.lightbox.close(); }
}