import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import {
  GetTaskTimelineResponseModel,
  TaskTimelineService,
  UpdateStatusRequestModel,
} from '@open-realtor/task-timeline/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';
import { Dialog } from '@angular/cdk/dialog';
import { UpdateTaskTimelineStatusComponent } from './update-status/update-task-timeline-status.component';
@Component({
  selector: 'app-task-timeline',
  templateUrl: './task-timeline.component.html',
  styles: [
    `
      .offer-card {
        background: #fff;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 1rem;
        margin-bottom: 1rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }
      .offer-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
      }
      .offer-table {
        width: 100%;
        border-collapse: collapse;
      }
      .offer-table td,
      .offer-table th {
        text-align: left;
        padding: 0.5rem;
        border-top: 1px solid #f0f0f0;
      }
      .color-red {
        color: red;
      }
      .color-green {
        color: green;
      }
      .p-4 {
        padding: 4%;
      }
    `,
  ],
})
export class DashboardTaskTimelineComponent implements OnInit, OnDestroy {
  list!: GetTaskTimelineResponseModel[];
  dropdownIndex: string | null = null;
  sub = new Subscription();

  tooltips = [
    {
      type: 'RadonFromDate',
      title: '🔍Radon Test',
      tooltip: {
        text: 'Arrange for a radon test, often set up by your inspector.',
        more: `<b>Radon Test</b>
<p><b>What this is:</b> Test for radon gas, a health hazard that can accumulate in basements.</p>
<p><b>Details:</b> Inspector places canisters for 48 hours. Results show if levels are above EPA limits (4 pCi/L).</p>
<p><b>Cost:</b> $125–$175.</p>
<p><b>Example:</b> High radon? Seller may install a mitigation system (~$1,200).</p>`,
      },
    },
    {
      type: 'RadonToDate',
      title: '📋Radon Test Revocation',
      tooltip: {
        text: 'Review radon test results and decide whether to proceed, renegotiate, or cancel.',
        more: `<b>Radon Test Revocation</b>
<p><b>What this is:</b> Decision point after radon test.</p>
<p><b>Details:</b> Accept, renegotiate (ask for mitigation), or cancel.</p>
<p><b>Example:</b> Radon is 6.0 pCi/L → you require seller to install system.</p>
<p><b>Who helps you:</b> Attorney, Inspector.</p>`,
      },
    },
    {
      type: 'PESTFromDate',
      title: '🔍Pest Inspection',
      tooltip: {
        text: 'Book a pest inspection, often done the same day as the home inspection.',
        more: `<b>Pest Inspection</b>
<p><b>What this is:</b> Check for termites, carpenter ants, and other pests.</p>
<p><b>Details:</b> Often done at the same time as the home inspection.</p>
<p><b>Cost:</b> $100–$150.</p>
<p><b>Example:</b> If termites are found, you can ask the seller for treatment before closing.</p>`,
      },
    },
    {
      type: 'PESTToDate',
      title: '📋Pest Inspection Contingency Revocation',
      tooltip: {
        text: 'Review pest inspection results and decide whether to proceed, renegotiate, or cancel.',
        more: `<b>Pest Inspection Contingency Revocation</b>
<p><b>What this is:</b> Decision point after pest inspection.</p>
<p><b>Details:</b> Same options — accept, renegotiate, or cancel.</p>
<p><b>Example:</b> If termite damage repair is $5,000, you may ask seller to treat before closing.</p>`,
      },
    },
    {
      type: 'MortgageFromDate',
      title: '🏦Loan Application',
      tooltip: {
        text: 'Complete and submit your full mortgage application to your lender.',
        more: `<b>Loan Application</b>
<p><b>What this is:</b> Full mortgage application submitted to your lender.</p>
<p><b>Details:</b> Provide income, assets, credit, and property details. Usually due within 5 days of P&S signing.</p>
<p><b>Example:</b> Lender may ask for pay stubs, bank statements, and tax returns.</p>`,
      },
    },
    {
      type: 'MortgageToDate',
      title: '🏦Loan Commitment Date',
      tooltip: {
        text: 'Work closely with your lender and provide documents quickly to secure the loan commitment.',
        more: `<b>Loan Commitment Date</b>
<p><b>What this is:</b> Lender’s written approval of your loan (not just pre-approval).</p>
<p><b>Details:</b> By this date, lender confirms you are cleared for financing subject to final closing conditions.</p>
<p><b>Example:</b> “Loan commitment due 9/30/2025.” If you don’t get it, seller can cancel.</p>`,
      },
    },
    {
      type: 'InspectionFromDate',
      title: '🔍Home Inspection',
      tooltip: {
        text: 'Call and schedule a home inspection right away. Attend and review the inspection report.',
        more: `<b>Home Inspection</b>
<p><b>What this is:</b> A professional review of the home’s condition.</p>
<p><b>Details:</b> Inspector checks structure, roof, plumbing, electrical, HVAC, and major systems. Takes 2–3 hours.</p>
<p><b>Cost:</b> $400–$700 (paid by buyer).</p>
<p><b>Example:</b> An inspector may find a roof leak → you negotiate a $5,000 seller credit.</p>
<p><b>Tip:</b> Attend the inspection to ask questions.</p>`,
      },
    },
    {
      type: 'InspectionToDate',
      title: '📋Inspection Contingency Revocation',
      tooltip: {
        text: 'Review inspection results and decide whether to proceed, renegotiate, or cancel.',
        more: `<b>Inspection Contingency Revocation</b>
<p><b>What this is:</b> Your decision point after inspection.</p>
<p><b>Details:</b> By the deadline, you must either:</p>
<ul>
  <li>Accept the property “as is”</li>
  <li>Negotiate repairs/credits</li>
  <li>Cancel and get your deposit back</li>
</ul>
<p>Example: Roof replacement estimate is $15,000 → you request $10,000 credit; if refused, you may cancel.</p>`,
      },
    },
    {
      type: 'InitialDeposit',
      title: '📝Initial Deposit (Earnest Money)',
      tooltip: {
        text: 'Send your deposit to the seller’s agent or escrow/attorney’s office.',
        more: `<b>Initial Deposit (Earnest Money)</b>
<p><b>What this is:</b> A first deposit that shows the seller you’re serious about buying.</p>
<p><b>Details:</b> Typically 1–5% of the purchase price, paid within 1 business day of offer acceptance. Funds are held in escrow (attorney or broker trust account).</p>
<p><b>Example:</b> On a $500,000 home, your earnest money might be $5,000–$10,000.</p>
<p><b>Tip:</b> Always verify wiring instructions directly with the attorney’s office to avoid wire fraud.</p>`,
      },
    },
    {
      type: 'OfferValidityDate',
      title: '🏛️ Hire Real Estate Attorney',
      tooltip: {
        text: 'Hire an attorney within 1–2 business days to review the P&S and assist with the closing process.',
        more: `<b>Hire Real Estate Attorney</b>
<p><b>What this is:</b> A real estate attorney protects your interests in the deal.</p>
<p><b>Details:</b> They review the Purchase & Sale Agreement, negotiate terms, handle escrow, and represent you at closing.</p>
<p><b>Example:</b> If inspection uncovers issues, your attorney will draft an addendum requesting a credit or repairs.</p>
<p><b>Tip:</b> Hire one immediately — delays here can stall your P&S.</p>`,
      },
    },
    {
      type: 'PS',
      title: '📜Purchase & Sale Agreement (P&S)',
      tooltip: {
        text: 'Have your attorney review the agreement several days in advance and sign by the deadline.',
        more: `<b>Purchase & Sale Agreement (P&S)</b>
<p><b>What this is:</b> The formal contract replacing your Offer.</p>
<p><b>Details:</b> Defines deposit amounts, financing, contingencies, and closing date.</p>
<p><b>Example:</b> Offer says “subject to financing” → P&S includes exact loan terms and deadlines.</p>
<p><b>Tip:</b> Attorney must review before you sign.</p>`,
      },
    },
    {
      type: 'AdditionalDeposit',
      title: '📝Additional Deposit (at P&S)',
      tooltip: {
        text: 'Prepare funds in advance and send the additional deposit when signing the P&S.',
        more: `<b>Additional Deposit (at P&S)</b>
<p><b>What this is:</b> A second deposit paid when P&S is signed.</p>
<p><b>Details:</b> Often 5–10% of purchase price (minus initial deposit). Held in escrow.</p>
<p><b>Example:</b> $25,000 deposit on a $500,000 home (initial deposit $5,000 + $20,000 additional at P&S).</p>
<p><b>Tip:</b> Prepare certified funds or wire ahead of time.</p>`,
      },
    },
    {
      type: 'SecureHomeownersInsurance',
      title: '🛡️ Secure Homeowners Insurance',
      tooltip: {
        text: 'Shop for insurance quotes and provide proof to your lender. Start 1–2 weeks before closing.',
        more: `<b>Secure Homeowners Insurance</b>
<p><b>What this is:</b> Required by lender before closing.</p>
<p><b>Details:</b> Covers fire, theft, liability. Premiums often escrowed with mortgage payment.</p>
<p><b>Cost:</b> ~$1,200/year for an average single-family home.</p>
<p><b>Example:</b> Lender requires a binder showing you are covered as of closing date.</p>`,
      },
    },
    {
      type: 'FinalWalkthrough',
      title: '🚶‍♂️Final Walkthrough',
      tooltip: {
        text: 'Schedule with the seller’s agent and inspect the property 24–48 hours before closing.',
        more: `<b>Final Walkthrough</b>
<p><b>What this is:</b> Last chance to check property before closing.</p>
<p><b>Details:</b> Usually 24–48 hours before closing. Confirm repairs done, no new damage, and home is empty.</p>
<p><b>Example:</b> You discover seller removed appliances that should stay → attorney raises issue at closing.</p>`,
      },
    },
    {
      type: 'ClosingDate',
      title: '🔑Closing Date',
      tooltip: {
        text: 'Prepare ID and wire funds several days in advance. Attend the closing to sign documents and get your keys.',
        more: `<b>Closing Date</b>
<p><b>What this is:</b> Final step where you legally become the owner.</p>
<p><b>Details:</b> Happens at attorney’s office, lender’s office, or via remote notary. You sign documents, wire funds, and receive keys.</p>
<p><b>Costs:</b> Closing costs = 2–4% of purchase price (lawyer fees, taxes, lender fees).</p>
<p><b>Example:</b> $500,000 home = ~$15,000 closing costs.</p>`,
      },
    }
  ];

  constructor(
    private taskTimelineService: TaskTimelineService,
    private alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    public dialog: Dialog
  ) {}

  ngOnInit(): void {
    this.getList();
    this.sub = this.refreshService.refresh$.subscribe(() => {
      this.getList();
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  getTooltipText(type: string) {
    return this.tooltips.find((t) => t.type === type)?.tooltip;
  }

  getLabelText(type: string) {
    return this.tooltips.find((t) => t.type === type)?.title;
  }

  toggleDropdown(index: string): void {
    if (this.dropdownIndex === index) {
      this.dropdownIndex = null;
    } else {
      this.dropdownIndex = index;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    // Tıklanan element
    const target = event.target as HTMLElement;

    // Eğer tıklanan element dropdown butonunun veya dropdown menüsünün içindeyse kapatma
    if (!target.closest('.action-dots')) {
      this.dropdownIndex = null;
    }
  }

  getList() {
    const request = {
      skip: 0,
      take: 10,
    };

    this.taskTimelineService.getList().subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;
      } else {
        this.list = [];
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    });
  }

  openUpdateStatus(arg: GetTaskTimelineResponseModel) {
    var dialogRef = this.dialog.open(UpdateTaskTimelineStatusComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        Id: arg.Id,
        StatusKey: arg.StatusKey,
      },
    });

    dialogRef.closed.subscribe((result) => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }
}
