import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

export type StatusKey = 'NS' | 'IP' | 'D' | 'B' | 'M';

interface StatusConfig {
  label: string;
  classSuffix: 'not-started' | 'in-progress' | 'done' | 'blocked' | 'missed';
  icon: 'clock' | 'progress' | 'check' | 'ban' | 'alert';
}

@Component({
  selector: 'app-task-timeline-status-badge',
  templateUrl: './task-timeline-status-badge.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles:[`.property-status-badge{
  --bg: #eef2f7;
  --fg: #334155;
  --bd: transparent;

  background: var(--bg);
  color: var(--fg);
  border: 1px solid var(--bd);

  &__icon{
    width: 1em;
    height: 1em;
    flex: 0 0 auto;
    opacity: .95;
  }

}

/* Renk setleri — label ile uyumlu */
.badge--not-started{  --bg:#f1f5f9; --fg:#334155; --bd:#e5e7eb; }         /* gri */
.badge--in-progress{  --bg:#e0f2fe; --fg:#075985; --bd:#bae6fd; }         /* mavi */
.badge--done{         --bg:#dcfce7; --fg:#166534; --bd:#bbf7d0; }         /* yeşil */
.badge--blocked{      --bg:#fee2e2; --fg:#991b1b; --bd:#fecaca; }         /* kırmızı */
.badge--missed{       --bg:#fff1e6; --fg:#9a3412; --bd:#ffddb5; }         /* turuncu */
`]
})
export class TaskTimelineStatusBadgeComponent {
  @Input() statusKey!: StatusKey;
  @Input() showIcon = true;

  private readonly map: Record<StatusKey, StatusConfig> = {
    NS: { label: 'Not Started', classSuffix: 'not-started', icon: 'clock' },
    IP: { label: 'In Progress', classSuffix: 'in-progress', icon: 'progress' },
    D: { label: 'Done', classSuffix: 'done', icon: 'check' },
    B: { label: 'Blocked', classSuffix: 'blocked', icon: 'ban' },
    M: { label: 'Missed', classSuffix: 'missed', icon: 'alert' },
  };

  get cfg(): StatusConfig {
    return this.map[this.statusKey] ?? this.map.NS;
  }

  get classes(): string {
    return [
      'property-status-badge',
      `badge--${this.cfg.classSuffix}`
    ].join(' ');
  }
}
