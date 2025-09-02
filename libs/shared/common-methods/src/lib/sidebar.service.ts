import { Injectable, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  private sidebarOpenSubject = new BehaviorSubject<boolean>(false);
  private _open$ = new BehaviorSubject<boolean>(false);
  readonly isOpen$ = this._open$.asObservable();
  get isOpen(): boolean {
    return this._open$.value;
  }

  open() {
    if (!this._open$.value) this._open$.next(true);
  }
  close() {
    if (this._open$.value) this._open$.next(false);
  }
  toggle() {
    this._open$.next(!this._open$.value);
  }

  constructor(router: Router, zone: NgZone) {
    router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.close());
  }
}
