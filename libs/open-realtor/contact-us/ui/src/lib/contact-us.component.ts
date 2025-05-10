import AOS from 'aos';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder } from '@angular/forms';

@Component({
    selector: 'app-contact',
    templateUrl: './contact-us.component.html'
})
export class ContactUsComponent {
  form: any;
  constructor(@Inject(PLATFORM_ID) private platformId: Object,
  private fb: FormBuilder
) { 
  this.form = this.fb.group({
    Name: null,
    Email: null,
    Message: null
  });
}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
  }


  submitForm(){
debugger;
console.log(this.form)
  }
}
