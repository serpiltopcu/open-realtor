
import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import AOS from 'aos';
@Component({
  selector: 'app-data-deletion',
  templateUrl: './data-deletion.component.html',
})
export class DataDeletionComponent {
  
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId))
      AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
  }
}
