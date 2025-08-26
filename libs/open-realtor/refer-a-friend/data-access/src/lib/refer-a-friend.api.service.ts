import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { Observable } from "rxjs";
import { ReferAFriendRequest } from "./refer-a-friend.request";



@Injectable({ providedIn: 'root' })
export class ReferAFriendApiService {
    constructor(
        private http: HttpService
    ) { }

    referAFriend(model: ReferAFriendRequest): Observable<CustomHttpResponse> {
        return this.http.post('/api/User/ReferAFriend', model);
    }

}
