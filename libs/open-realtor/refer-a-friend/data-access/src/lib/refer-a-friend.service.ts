import { Injectable } from "@angular/core";
import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Observable, Subject, takeUntil } from "rxjs";
import { ReferAFriendApiService } from "./refer-a-friend.api.service";
import { ReferAFriendRequest } from "./refer-a-friend.request";


@Injectable()
export class ReferAFriendService {
    destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(
        private referAFriendApiService: ReferAFriendApiService
    ) { }

    referAFriend(model: ReferAFriendRequest): Observable<CustomHttpResponse> {
        return this.referAFriendApiService.referAFriend(model)
            .pipe(takeUntil(this.destroy$));
    }
}