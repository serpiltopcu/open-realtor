import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { AddContactRequest } from "./contact-us.request";

@Injectable({ providedIn: 'root' })
export class ContactUsApiService {
  constructor(
    private http: HttpService
  ) { }

  addContactMessage(model: AddContactRequest): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      AddContactRequest>('/api/ContactUs/AddContactRequest', model);
  }
}
