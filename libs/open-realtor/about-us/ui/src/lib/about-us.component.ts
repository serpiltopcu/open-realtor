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
    { id: 'OneA', title: 'What is Opentrue?', content: "Opentrue is not a traditional real estate agency. We're an AI-powered platform built to help home buyers save thousands by eliminating high commissions, sales pressure, and outdated practices. For a flat $1,500 fee, we simplify the entire home buying process — from search to close — using smart tools, transparent pricing, and optional licensed support. Opentrue is currently available to buyers in Massachusetts." },
    { id: 'TwoA', title: 'Who is Opentrue for?', content: "Opentrue is made for home buyers who want more control, clarity, and cost savings. If you're frustrated with vague advice, hidden fees, or aggressive agents — we’re for you. First-time buyers especially benefit from our guided experience and easy-to-use tools." },
    { id: 'ThreeA', title: 'What does it cost? How do buyers save money?', content: "We charge a flat $1,500 — only after you close.  This is a fraction of the typical 3% buyer-agent commission (which could cost $15,000 on a $500K home). In most cases, sellers still cover the buyer-side fee — we keep $1,500, and the rest is returned to you as a rebate." },
    { id: 'FourA', title: 'What if I already have a real estate agent?', content: "If you’ve signed an exclusive agreement with an agent, we recommend continuing with them. If not, Opentrue offers a more affordable, transparent, and flexible alternative — built to empower you." }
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
