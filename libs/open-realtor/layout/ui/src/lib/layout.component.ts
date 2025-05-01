import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService } from '@open-realtor/login/data-access';
import { ModalService } from '@open-realtor/shared/services/modal';
import * as Aos from 'aos';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html'
})
export class LayoutComponent {
  scrollVisible: boolean = false;
  isVisible = false;
  isBackdropVisible = false; // Track backdrop visibility
  private modalSubscription!: Subscription;
  
  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (window.scrollY > 100) {
      this.scrollVisible = true;
    } else {
      this.scrollVisible = false;
    }
  }

  constructor(
    private modalService: ModalService,
    private authService: AuthService,
  ) { 
    const userJson = localStorage.getItem('user');
    if (userJson) {
      this.authService.setUser(JSON.parse(userJson));
    }
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngOnInit() {
    this.modalSubscription = this.modalService.modalState$.subscribe(
      (state) => {
        this.isVisible = state;
      }
    );

    Aos.init();
  }
}

