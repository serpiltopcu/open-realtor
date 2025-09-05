import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

type Variant = 'badge' | 'button';

interface StatusConfig {
  label: string;
  classSuffix: string; 
  icon: 'pencil' | 'users' | 'inbox' | 'paper-plane' | 'check' | 'layers' | 'x' | 'shuffle' | null;
}

@Component({
  selector: 'app-offer-status-badge',
  templateUrl: './offer-status-badge.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OfferStatusBadgeComponent {
  @Input() statusKey: string | null = null;
  @Input() variant: Variant = 'badge';    
  @Input() showIcon = true;

  private readonly map: Record<string, StatusConfig> = {
    'D':   { label: 'Draft',                    classSuffix: 'draft',                       icon: 'pencil' },
    'WCS': { label: 'Waiting Co-Buyer Signature', classSuffix: 'waiting-co-buyer-signature', icon: 'users'  },
    'RC':  { label: 'Received',                classSuffix: 'received',                    icon: 'inbox'  },
    'A':   { label: 'Accepted',                classSuffix: 'accepted',                    icon: 'check'  },
    'AB':  { label: 'Accepted (Backup)',       classSuffix: 'accepted-as-backup',          icon: 'layers' },
    'S':   { label: 'Submitted',               classSuffix: 'submitted',                   icon: 'paper-plane' },
    'RJ':  { label: 'Rejected',                classSuffix: 'rejected',                    icon: 'x' },
    'CO':  { label: 'Counter Offer',           classSuffix: 'counter-offer',               icon: 'shuffle' }
  };

  get cfg(): StatusConfig {
    const key = (this.statusKey ?? '').toUpperCase();
    return this.map[key] ?? {
      label: this.statusKey ?? 'Unknown',
      classSuffix: '',
      icon: null
    };
  }

  get classes(): string {
    return ['property-status-badge', this.cfg.classSuffix].filter(Boolean).join(' ');
  }
}
