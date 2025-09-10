import { CustomHttpResponse } from '@open-realtor/shared/http-client';
import { Injectable } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ReferAFriendResponseModel } from './admin-refer-a-friend.response';
import { AdminReferAFriendApiService } from './admin-refer-a-friend.api.service';

@Injectable({ providedIn: 'root' })
export class AdminReferAFriendService {
  destroy$: Subject<boolean> = new Subject<boolean>();

  constructor(private api: AdminReferAFriendApiService) {}

  getReferAFriendList(): Observable<
    CustomHttpResponse<ReferAFriendResponseModel[]>
  > {
    return this.api.getReferAFriendList().pipe(takeUntil(this.destroy$));
  }
}
