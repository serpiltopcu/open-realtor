import { Component, HostListener } from '@angular/core';
import { Subscription } from 'rxjs';
import { ModalService } from '@open-realtor/shared/services/modal';
import * as Aos from 'aos';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html'
})
export class LayoutComponent {
  isVisible = false;
  isBackdropVisible = false; 
  modalSubscription!: Subscription;
    isChatOpen = false;
  constructor(
    private modalService: ModalService
  ) {  
  }


  ngOnInit() {
    this.modalSubscription = this.modalService.modalState$.subscribe(
      (state) => {
        this.isVisible = state;
      }
    );

    Aos.init();
  }

    toggleChat() {
    this.isChatOpen = !this.isChatOpen;
  }

}

