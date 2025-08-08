import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  private sidebarOpenSubject = new BehaviorSubject<boolean>(false);
  sidebarOpen$ = this.sidebarOpenSubject.asObservable();

  toggle() {
    const current = this.sidebarOpenSubject.value;
    this.sidebarOpenSubject.next(!current);
  }

  close() {
    this.sidebarOpenSubject.next(false);
  }

  open() {
    this.sidebarOpenSubject.next(true);
  }

  get isOpen(): boolean {
  return this.sidebarOpenSubject.value;
}
}
