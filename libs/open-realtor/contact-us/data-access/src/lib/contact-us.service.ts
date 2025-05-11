import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { AddContactRequest } from "./contact-us.request";
import { ContactUsApiService } from "./contact-us.api.service";

@Injectable()
export class ContactUsService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private contactUsApiService: ContactUsApiService
    ) { }

    addContactMessage(model: AddContactRequest
    ): Observable<CustomHttpResponse> {
       return this.contactUsApiService.addContactMessage(model)
       .pipe(takeUntil(this.destroy$));
    }
}
