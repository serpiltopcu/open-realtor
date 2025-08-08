import { Component, OnInit } from '@angular/core';
import { FacebookClientLoaderService } from '@open-realtor/shared/common-methods/src';

@Component({
  selector: 'app-facebook-callback',
  template: `
<div class="container py-5">
  <div class="row justify-content-center">
    <div class="d-flex align-items-center justify-content-center min-vh-100">
  <p class="fs-4 fw-semibold text-primary">Connecting with Facebook...</p>
</div>
  </div>
</div> <div class="overlay-spinner">
    <div class="spinner"></div>
</div> `
})
export class FacebookCallbackComponent implements OnInit {

  constructor(private fbService: FacebookClientLoaderService) { }

  ngOnInit(): void {
    this.fbService.handleLoginRedirect();
  }
}
