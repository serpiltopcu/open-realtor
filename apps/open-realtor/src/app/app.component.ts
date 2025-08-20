import { ChangeDetectorRef, Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styles: [  `#preloader{position:fixed;inset:0;z-index:9999;background:#fff;display:grid;place-items:center}.ctn-preloader .icon img{display:block}    `,
  ],
})
export class AppComponent {
  showPreloader = true;
  private sub?: Subscription;

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.sub = this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        this.showPreloader = false;
        this.cdr.markForCheck(); 
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
