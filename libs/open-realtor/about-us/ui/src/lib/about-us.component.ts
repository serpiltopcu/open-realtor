import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import AOS from 'aos';
import { SwiperService } from '@open-realtor/shared/services/swiper';

@Component({
  selector: 'app-about-us',
  templateUrl: './about-us.component.html'
})
export class AboutUsComponent {
  accordionItems = [
    { id: 'OneA', title: 'Who we are?', content: 'Our founders Dustin Moskovitz and Justin Rosenstein met while leading Engineering.' },
    { id: 'TwoA', title: 'What’s our goal', content: 'Our founders Dustin Moskovitz and Justin Rosenstein met while leading Engineering.' },
    { id: 'ThreeA', title: 'Our vision', content: 'Our founders Dustin Moskovitz and Justin Rosenstein met while leading Engineering.' }
  ];
  logoImages = [
    'assets/images/logo/p_logo_07.png', 'assets/images/logo/p_logo_08.png', 'assets/images/logo/p_logo_09.png',
    'assets/images/logo/p_logo_10.png', 'assets/images/logo/p_logo_11.png', 'assets/images/logo/p_logo_12.png'
  ];
  constructor(@Inject(PLATFORM_ID) private platformId: Object, private swiperService: SwiperService) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
  }
  ngAfterViewInit(): void {
    this.swiperService.initSwiper('#carousel1', 1, 20, 3000, 3, 6, 5);
  }
}
