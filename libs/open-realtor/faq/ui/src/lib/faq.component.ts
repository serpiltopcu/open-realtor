import AOS from 'aos';
import { Component, ElementRef, Inject, PLATFORM_ID, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-faq',
    templateUrl: './faq.component.html'
})
export class FaqComponent {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
  }
  @ViewChild('BeforeSendingOffer') beforeSendingOfferElement!: ElementRef;
  @ViewChild('BuildSendOffer') buildSendOfferElement!: ElementRef;
  @ViewChild('Closing') closingElement!: ElementRef;
  @ViewChild('AfterClosing') afterClosingElement!: ElementRef;

  scrollToSection(section: string) {
    const sectionMap: any = {
        BeforeSendingOffer: this.beforeSendingOfferElement,
        BuildSendOffer: this.buildSendOfferElement,
        Closing: this.closingElement,
        AfterClosing: this.afterClosingElement
    };

    if (sectionMap[section]) {
      sectionMap[section].nativeElement.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
