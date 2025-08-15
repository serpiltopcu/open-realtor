import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AiService {
 private static _id = Math.random().toString(36).slice(2, 8);
  constructor(private http: HttpClient) {  }
  private _dialogOpen = new BehaviorSubject<boolean>(false);
  dialogOpen$ = this._dialogOpen.asObservable();

  toggleDialog() {
    const current = this._dialogOpen.getValue();
    this._dialogOpen.next(!current);
  }

  closeDialog() {
    this._dialogOpen.next(false);
  }

  sendMessage(message: string) {
    return this.http.post<{ reply: string }>('http://localhost:5001/chat', { message });
  }
}
