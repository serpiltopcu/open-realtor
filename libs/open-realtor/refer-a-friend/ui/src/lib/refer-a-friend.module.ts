import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import {DashboardLoaderModule} from '@open-realtor/shared/ui/dashboard/loader';
import { ReferAFriendComponent } from './refer-a-friend.component';
import { ReferAFriendService } from '@open-realtor/refer-a-friend/data-access';

const routes: Routes = [
  {
    path: '',
    component: ReferAFriendComponent,
  },
];


@NgModule({
  imports: [CommonModule,
    CustomHttpClientModule,
    DashboardLoaderModule,
    RouterModule.forChild(routes),
  ],
  providers: [ReferAFriendService],
  declarations: [ReferAFriendComponent]
})
export class ReferAFriendModule {}
