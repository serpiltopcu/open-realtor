// offer-status-badge.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OfferStatusBadgeComponent } from './offer-status-badge.component';
import { TaskTimelineStatusBadgeComponent } from './task-timeline/task-timeline-status-badge.component';

@NgModule({
  declarations: [OfferStatusBadgeComponent, TaskTimelineStatusBadgeComponent],
  imports: [CommonModule],
  exports: [OfferStatusBadgeComponent, TaskTimelineStatusBadgeComponent],
})
export class OfferStatusBadgeModule {}