import { Injectable } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  AddDocumentRequestModel,
  DocumentService,
} from '@open-realtor/documents/data-access';
import {
  AttachmentModel,
  OfferRequestModel,
} from '@open-realtor/form/data-access';
import {
  AuthService,
  GetProfileResponse,
} from '@open-realtor/login/data-access';
import { GetOfferDetailResponseModel } from '@open-realtor/offers/data-access';
import { environment } from '@open-realtor/shared/environments';
import { catchError, forkJoin, map, of } from 'rxjs';

export enum OfferStatusEnumModel {
  WaitingCoBuyerSignature = 'WCS',
  Received = 'RC',
  Submitted = 'S',
  Accepted = 'A',
  AcceptedAsBackup = 'AB',
  Rejected = 'RJ',
  CounterOffer = 'CO',
  Draft = 'D',
}

export const EDITABLE_STATUSES = new Set(['WCS', 'D', 'RC']);

@Injectable({
  providedIn: 'root',
})
export class OfferCommonMethodService {
  userProfile: GetProfileResponse | null = null;
  opentrueRate = environment.commission;

  constructor(
    private fb: FormBuilder,
    private documentService: DocumentService,
    private authService: AuthService
  ) {}

  getTooltipField(): any[] {
    return [
      {
        name: 'IHaveEnoughFund',
        tooltip: {
          text: 'This means you have some money saved to show you’re serious about buying. It’s called a “deposit” and it goes toward the home.',
          more: `<p"When your offer is accepted, you’ll be asked to send in a small amount of money—usually $1,000 to $5,000—to show you’re committed to buying the home. This is called an initial deposit or earnest money.</p>
<p>📌 What happens to it?</p>
<p>It’s held safely by a third party (not the seller).</p>
<p>It goes toward your final payment when the sale is finished.</p>
<p>If the deal falls through for a good reason (like the inspection finds a serious issue), you will get it back.</p>
<p>📌 Why it matters:</p>
<p>Having this money ready now makes the process faster and shows sellers you're ready to move forward."</p>`,
        },
      },
      {
        name: 'IHavePreApproval',
        tooltip: {
          text: `A pre-approval is a letter from a bank or mortgage company that says you’re likely approved to borrow the money you need to buy a home. It means a lender has reviewed your finances and confirmed you're ready to make an offer.`,
          more: `<p>A pre-approval letter is a short document from a bank or mortgage company that says you're financially qualified to buy a home.</p>
<p>It shows the seller that:</p>
<p>You've already talked to a lender</p>
<p>The lender has looked at your income, credit, and savings</p>
<p>You can likely borrow the money you need to buy the home</p>
<p>📌 Why it matters:</p>
<p>Sellers trust buyers with pre-approval letters more because they know you’re serious and can likely finish the purchase. Without one, sellers might not consider your offer—especially if others are bidding too.</p>`,
        },
      },
      {
        name: 'PropertyAddress',
        tooltip: {
          text: 'Enter the full address of the home you’re making an offer on. This must match the listing.',
          more: ` <p>Provide the complete address of the property you want to buy, including:</p>
  <ul>
    <li>Street number and name</li>
    <li>Unit or apartment number (if applicable)</li>
    <li>City, State, and ZIP Code</li>
  </ul>
  <p>This address will be used on all legal documents and submitted to the seller. Make sure it matches exactly as shown on the property listing or MLS record.</p>
  <p><strong>Example:</strong><br>123 Maple Avenue, Unit 2A, Somerville, MA 02143</p>
  <p>If you’re unsure of the exact format, refer to the listing page or tax record to confirm.</p>`,
        },
      },
      {
        name: 'PropertyUsingType',
        tooltip: {
          text: 'Why it matters: Lenders and sellers treat offers differently based on how you plan to use the home. It can affect your loan terms, required down payment, and how competitive your offer looks',
          more: `<ul>
    <li><strong>Primary Residence:</strong> This will be your main home where you live most of the year.</li>
    <li><strong>Secondary Residence:</strong> This will be a second home, like a vacation property or part-time residence.</li>
    <li><strong>Investment Property:</strong> This property will be rented out or used to generate income.</li>
  </ul>

  <h4>Why this matters</h4>
  <p>How you intend to use the property—whether as a primary home, secondary residence, or investment—can affect:</p>

  <ul>
    <li><strong>Loan requirements:</strong> Lenders offer better rates and lower down payments for primary homes.</li>
    <li><strong>Underwriting rules:</strong> Investment and second homes often require more documentation and higher reserves.</li>
    <li><strong>Offer strength:</strong> Sellers may favor buyers planning to live in the home, especially in competitive markets.</li>
    <li><strong>Taxes & insurance:</strong> Property taxes and insurance premiums can vary significantly based on usage.</li>
  </ul>

  <p><strong>Choosing the right category helps us to support you better.</strong></p>`,
        },
      },
      {
        name: 'PurchasePrice',
        tooltip: {
          text: 'The purchase amount is the price you are offering to buy the property.',
          more: `<p><strong>Purchase Price</strong> is the dollar amount you’re willing to pay for the property. It’s the headline number of your offer and plays a major role in how competitive your offer is.</p>

  <ul>
    <li>A higher purchase price can make your offer more appealing to the seller.</li>
    <li>However, offering too much over the home's appraised value might impact your loan approval or require more cash at closing.</li>
  </ul>

  <p><strong>Example:</strong> If a home is listed at <strong>$500,000</strong> and you offer <strong>$510,000</strong>, your purchase price is <strong>$510,000</strong>. If the appraisal later comes in at <strong>$495,000</strong>, you may need to negotiate or cover the <strong>$15,000</strong> gap yourself.</p>`,
        },
      },
      {
        name: 'OfferValidityDate',
        tooltip: {
          text: `The deadline for the seller to accept, reject, or counter your offer. After this time, the offer expires.
Typically within 24 to 48 hours`,
          more: ` <p><strong>Offer Validity Date</strong> (sometimes called <em>Offer Validity Date</em>) tells the seller how long your offer is valid. If the seller hasn’t responded by this date and time, the offer is no longer legally binding.</p>

  <ul>
    <li>Setting a clear deadline helps move negotiations along and can prevent delays in competitive markets.</li>
  </ul>

  <p><strong>Example:</strong> You submit an offer on <strong>May 30</strong> and set the validity to <strong>June 1 at 5:00 PM</strong>. If the seller doesn’t respond by then, you’re no longer obligated to proceed — even if they accept after the deadline.</p>`,
        },
      },
      {
        name: 'PayOptionType',
        tooltip: {
          text: 'Choose how you plan to pay for the home—either with all cash or through a mortgage loan. This affects how sellers view the strength of your offer.',
          more: `
  <p>Your <strong>Pay Option</strong> indicates whether you're buying the home with all cash or using a mortgage loan:</p>

  <ul>
    <li><strong>100% Cash:</strong> You’re paying the full price without financing. This is attractive to sellers because it means faster closing and fewer risks.</li>
    <li><strong>Loan:</strong> You’re financing some or most of the purchase. Sellers may ask for a pre-approval letter and consider the risk of financing delays.</li>
  </ul>

  <p><strong>Example:</strong></p>
  <ul>
    <li>A cash offer for <strong>$500,000</strong> can close quickly, often within 1–2 weeks.</li>
    <li>A financed offer for the same amount may take 30–45 days and depends on lender approval, appraisal, and underwriting.</li>
  </ul>
`,
        },
      },
      {
        name: 'DownPayment',
        tooltip: {
          text: 'The down payment is the portion of the home’s price you pay upfront with your own money. This % shows how much you’re contributing before getting a loan.',
          more: `
  <p>The down payment is the money you bring to the table when buying a home—not borrowed from the bank. It’s usually expressed as a percentage of the purchase price.
</p>
<br>Example:</br>
If the home costs $400,000 and you put down 10%, that means you’re paying $40,000 up front and borrowing the remaining $360,000 through a loan.</p>
<p>Why it matters:</br>
A higher down payment (like 20%) can get you better loan rates and help you avoid private mortgage insurance (PMI).</p>
<p>A lower down payment (like 3%–5%) is allowed for many loan types, but may lead to higher monthly payments or PMI.</p>
<p>Cash buyers usually put down 100% (no loan).</p>
`,
        },
      },
      {
        name: 'InitialDeposit',
        tooltip: {
          text: `An earnest deposit showing you’re serious. Typically $1,000.`,
          more: `
  <p>The Initial Deposit (Earnest Money) is a good-faith deposit you put down with your offer. It’s held in escrow and applied toward your down payment or closing costs.</p>

  <ul>
    <li>Refundable if the deal falls through due to contingencies (inspection, financing, etc.).</li>
    <li>Non-refundable if you cancel for reasons not covered by contingencies.</li>
    <li>If your offer is accepted, you must usually deliver the deposit (check or wire) to the seller’s brokerage or attorney <strong>within 1 business day</strong>.</li>
  </ul>

  <p><strong>Example:</strong>For a $500,000 home, a typical deposit is about $1,000. If accepted, it’s held in escrow and applied at closing.</p>`,
        },
      },
      {
        name: 'AdditionalDeposit',
        tooltip: {
          text: 'A second deposit due when the purchase agreement is signed. Typically 5% of the price minus your initial deposit.',
          more: `
  <p>The Additional Deposit is a follow-up earnest money payment you make once the seller formally accepts your offer and both parties sign the purchase agreement. This strengthens your commitment by increasing the total amount held in escrow.</p>

  <ul>
    <li>Applied toward your down payment or closing costs at closing.</li>
    <li>Default is 5% of the purchase price minus your initial deposit, but you may adjust it.</li>
    <li>A higher deposit can make your offer more competitive.</li>
  </ul>

  <p><strong>Example:</strong>If you offer $500,000 with a $1,000 initial deposit, you would add about $24,000 when the purchase agreement is signed. This makes your total deposit $25,000, which will be credited toward your final payment at closing.</p>
`,
        },
      },
      {
        name: 'PSSignDate',
        tooltip: {
          text: 'The date when both buyer and seller sign the purchase agreement. This marks the official start of the contract timeline.',
          more: `
  <p>The <strong>Sales Agreement Date</strong> (also known as the Contract Date or Mutual Acceptance Date) is when both parties have signed the purchase agreement and are officially under contract.</p>

  <ul>
    <li>This date starts the clock for all key milestones—inspections, contingencies, financing, and closing deadlines.</li>
  </ul>

  <p>It's critical for legal timelines and coordination with lenders, attorneys, and agents.</p>

  <p><strong>Example:</strong><br>
  If you and the seller both sign on <strong>June 5</strong>, the Sales Agreement Date is June 5. If your inspection contingency allows 10 days, it would expire on June 15.</p>
`,
        },
      },
      {
        name: 'ClosingDate',
        tooltip: {
          text: 'The day when the sale is finalized—ownership transfers, funds are paid, and you get the keys.',
          more: `
    <p>The <strong>Closing Date</strong> is the scheduled day when the buyer and seller complete the transaction.</p>
    <p><b>If less than 30 days (mortgage buyer):</b></p>
    <p>“Warning: Closing in less than 30 days may not allow enough time for mortgage approval and processing.”</p>
    <p><b>If more than 45 days:</b></p>
    <p>“Warning: Closing beyond 45 days may weaken your offer and reduce seller confidence.”</p>
  
  <p><strong>Example:</strong><br>
  If your offer is accepted on <strong>May 15</strong> and you request a closing date of <strong>June 20</strong>, that gives time for inspections, appraisals, loan processing, and final walkthroughs.</p>
`,
        },
      },
      {
        name: 'ClosingDate',
        tooltip: {
          text: 'The day when the sale is finalized—ownership transfers, funds are paid, and you get the keys.',
          more: `
        <p>The <strong>Closing Date</strong> is the scheduled day when the buyer and seller complete the transaction.</p>
        <ul>
          <li>On this day, the buyer signs final loan documents, pays closing costs, and the title officially transfers.</li>
          <li>The closing date is negotiable and typically occurs 30–45 days after signing the purchase agreement (or sooner for cash deals).</li>
        </ul>
        <p><strong>Example:</strong><br>
        If your offer is accepted on <strong>May 15</strong> and you request a closing date of <strong>June 20</strong>, that gives time for inspections, appraisals, loan processing, and final walkthroughs.</p>
      `,
        },
      },
      {
        name: 'PreApprovalDocuments',
        tooltip: {
          text: "Pre-approval is a statement from your lender confirming that you qualify for a loan based on your financial information, showing you're ready to proceed with the purchase.",
          more: `
        <p>A <strong>Pre-Approval Letter</strong> is a document from your lender confirming how much you're qualified to borrow based on your credit, income, and assets.</p>
        <ul>
          <li>Including this letter with your offer reassures sellers that you’re a serious, financially capable buyer.</li>
          <li>In competitive markets, offers without a pre-approval are often not considered.</li>
        </ul>
        <p><strong>Example:</strong><br>
        You’re making a <strong>$450,000</strong> offer and upload a pre-approval letter showing you're approved for up to <strong>$500,000</strong>. This gives the seller confidence in your ability to close.</p>
      `,
        },
      },
      {
        name: 'CheckDocuments',
        tooltip: {
          text: '(Optional) Upload a photo of your deposit check made payable to the listing real estate company. This strengthens your offer by showing you’re ready to proceed.         ',
          more: `
     <p>While optional, uploading a picture of your initial deposit (earnest money) deposit check shows the seller you're serious and financially prepared.</p>
<p>-Make the check payable to the listing real estate company (not the seller)</p>
<p>- Include the property address in the memo line</p>
<p>This step isn’t required to submit your offer—but it can make your offer stand out, especially in competitive markets.</p>
<p>Example:</p>
<p>A $10,000 check made out to “Smith Realty Group” with “123 Main Street Earnest Deposit” in the memo line adds credibility and may give you an edge over similar offers.</p>`,
        },
      },
      {
        name: 'MortgageIsSelect',
        tooltip: {
          text: `Adds a condition to your offer that allows you to cancel without penalty if you're unable to get financing. Common in offers with a loan.`,
          more: `
        <p>A <strong>Mortgage Contingency</strong> protects you if your loan falls through. If you can’t secure financing by a certain date, you can legally back out of the deal and get your deposit refunded.</p>
        <ul>
          <li>Recommended if you're financing the home</li>
          <li>Waiving this contingency may strengthen your offer—but it increases your financial risk</li>
        </ul>
        <p><strong>Example:</strong><br>
        You offer <strong>$500,000</strong> with a mortgage contingency giving you 21 days to finalize your loan. If your lender declines the mortgage within that time, you can walk away without losing your deposit.</p>
      `,
        },
      },
      {
        name: 'MortgageFromDate',
        tooltip: {
          text: 'The date you plan to formally apply for your mortgage. This is usually required within a few days of offer acceptance.',
          more: `
        <p>The <strong>Loan Application Date</strong> is when you agree to submit your full mortgage application to your lender—typically within 1 to 2 business days after your Sales agreement is signed.</p>
        <ul>
          <li>It helps the seller and their agent track financing progress.</li>
          <li>Delays in applying can push back the entire closing timeline.</li>
        </ul>
        <p><strong>Example:</strong><br>
        <p>Your  P&S date is on June 1. If you enter June 2 as your loan application date, it shows you're on track to meet financing deadlines and avoid delays.</p>
</p>
      `,
        },
      },
      {
        name: 'MortgageToDate',
        tooltip: {
          text: 'The deadline by which your lender must provide a formal mortgage commitment. This confirms your financing is fully approved.',
          more: `
        <p>The <strong>Loan Commitment Date</strong> is when your lender is expected to issue a binding mortgage commitment — meaning underwriting is complete and major conditions are cleared.</p>
        <ul>
          <li><b>Default:</b> 7 days before the closing date.</li>
          <li>Typically falls about <b> 3 weeks after your loan application </b></li>
          <li>This reassures the seller that financing is on track.</li>
          <li>If not met, the seller may cancel the agreement unless an extension is granted.</li>
        </ul>
        <p><strong>Example:</strong><br>
       <p>If your P&S agreement is signed on June 1, you apply for your loan right away, and your closing date is July 1, the default Loan Commitment Date would be June 24. That gives about 3 weeks from loan application to final approval.</p></p>
      `,
        },
      },
      {
        name: 'InspectionIsSelect',
        tooltip: {
          text: 'Adds a condition that allows you to inspect the home and cancel or renegotiate if major issues are found. Protects you from buying a home with hidden problems.',
          more: `
        <p>An <strong>Inspection Contingency</strong> gives you the right to hire a licensed inspector to examine the home for structural, mechanical, or safety issues.</p>
        <ul>
          <li>If serious problems are found, you can negotiate repairs, ask for a price reduction, or cancel the contract and get your deposit back.</li>
          <li>If you waive this contingency, you accept the home “as is” and carry the risk for any repairs.</li>
        </ul>
        <p>Typical timeframe: 5–10 business days after the offer is accepted.</p>
        <p><strong>Example:</strong><br>
        You submit an offer on <strong>May 15</strong> with a 7-day inspection contingency. After inspection, you find roof damage and request a <strong>$7,000</strong> credit. If the seller refuses, you can walk away without penalty.</p>
      `,
        },
      },
      {
        name: 'InspectionFromDate',
        tooltip: {
          text: 'The day you plan to complete the home inspection. It must fall within your contingency window if included.',
          more: `
        <p>The <strong>Inspection Date</strong> is when you expect to have a licensed home inspector evaluate the property for structural, electrical, plumbing, roofing, and other key issues.</p>
        <ul>
          <li>This must occur within the inspection contingency period—typically 5 to 10 days from the offer acceptance.</li>
          <li>Scheduling early helps avoid delays and gives you time to review the report and respond.</li>
        </ul>
        <p><strong>Example:</strong><br>
        Your offer is accepted on <strong>June 1</strong> and you have a 7-day inspection contingency. You schedule the inspection for <strong>June 5</strong> to leave time for reviewing the report and requesting repairs if needed.</p>
      `,
        },
      },
      {
        name: 'InspectionToDate',
        tooltip: {
          text: 'The last date you can cancel the deal or request changes based on the inspection findings—before the contingency expires.',
          more: `
        <p>The <strong>Inspection Revoke Date</strong> is the deadline by which you must take action—either cancel the contract, request repairs, or proceed—based on your home inspection.</p>
        <ul>
          <li>If you do nothing by this date, the contingency expires, and you move forward “as is.”</li>
          <li>If you choose to cancel before this date due to inspection results, your deposit is typically refundable.</li>
        </ul>
        <p><strong>Example:</strong><br>
        Your inspection is on <strong>June 5</strong>, and your contingency period is 7 days. Your Inspection Revoke Date would be <strong>June 8</strong>. If serious issues are found, you must submit a written notice to revoke or negotiate by this date.</p>
      `,
        },
      },
      {
        name: 'InspectionIsDefectAllowance',
        tooltip: {
          text: `(Optional) Choose whether you'd like to include a repair allowance in your offer. Not common, but can be a smart move in competitive market`,
          more: `
        <p>Selecting <strong>Yes</strong> allows you to add a <strong>Defect Allowance</strong>—a set dollar amount you’re willing to cover for inspection-related repairs without asking the seller to fix them.</p>
        <p>While not standard, this can make your offer more attractive in a hot market by showing flexibility and reducing potential delays.</p>
        <p><strong>Example:</strong> In a bidding war, including a <strong>$5,000</strong> allowance may signal to the seller that you won’t nickel-and-dime them after the inspection, giving you a competitive edge.</p>
      `,
        },
      },
      {
        name: 'InspectionDefectAllowance',
        tooltip: {
          text: `The dollar amount you’re willing to absorb for repairs instead of asking the seller to fix them.`,
          more: `
        <p>The <strong>Defect Allowance</strong> is a predefined amount (e.g., $2,000–$10,000) you’re willing to accept for possible repairs revealed during inspection. If you are adding defect allowance, we do not recommend including more than 1–3% of your offer price. Higher amounts may weaken your negotiating position.</p>
        <ul>
          <li>It simplifies post-inspection negotiations.</li>
          <li>You’re signaling to the seller: “I’ll take care of repairs—just reduce the price or credit me this amount.”</li>
        </ul>
        <p><strong>Example:</strong> You offer $450,000 and include a $7,500 defect allowance. After inspection, if minor electrical or plumbing issues come up under that amount, you proceed without asking for further concessions.</p>
      `,
        },
      },
      {
        name: 'PestIsSelect',
        tooltip: {
          text: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found. Lets you inspect the home for termites or other wood-destroying pests. You can cancel the deal if major pest issues are found.',
          more: `
        <p>A <strong>Pest Inspection Contingency</strong> gives you the right to have the home professionally checked for termites, carpenter ants, or other wood-destroying organisms (WDOs).</p>
        <ul>
          <li>Common in certain states or with older homes</li>
          <li>If significant pest damage is found, you can renegotiate or back out without losing your deposit</li>
        </ul>
        <p><strong>Example:</strong> You include a pest contingency with a 7-day window. If the report shows termite activity in the foundation, you can request treatment or walk away from the deal.</p>
      `,
        },
      },
      {
        name: 'PestFromDate',
        tooltip: {
          text: 'The day you plan to have the pest inspection completed. Must fall within your pest contingency window.',
          more: `
        <p>The <strong>Pest Inspection Date</strong> is when a licensed pest control expert will evaluate the property for signs of infestation or damage.</p>
        <p>This should happen early in the contingency window to allow time for follow-up.</p>
        <p><strong>Example:</strong> If your offer is accepted on June 1 and you have a 7-day pest contingency, you might schedule the inspection for June 4.</p>
      `,
        },
      },

      {
        name: 'PestToDate',
        tooltip: {
          text: 'The last day you can cancel or renegotiate based on pest inspection results without penalty.',
          more: `
        <p>The <strong>Pest Inspection Revoke Date</strong> is your deadline to act based on pest findings—cancel the deal, request repairs, or proceed.</p>

        <ul>
          <li>If no action is taken by this date, the pest contingency expires, and you move forward as-is.</li>
        </ul>

        <p><strong>Example:</strong> With a pest inspection on June 4 and a 3-day review period, your revoke date might be June 7. If active termite damage is found, you must notify the seller by then to cancel or renegotiate.</p>
      `,
        },
      },
      {
        name: 'RadonIsSelect',
        tooltip: {
          text: 'Allows you to test the home for radon gas—a radioactive health hazard—and cancel or renegotiate if levels are above safe limits.',
          more: `
        <p><strong>Radon</strong> is a colorless, odorless, radioactive gas that naturally occurs in soil and rock. It can seep into homes—especially through basements and foundations—and build up to unsafe levels over time. Long-term exposure to high radon levels can increase the risk of lung cancer.</p>

        <p>A <strong>Radon Contingency</strong> lets you test the home for radon after your offer is accepted. If the test shows unsafe levels (4.0 pCi/L or higher, as defined by the EPA), you have the right to:</p>

        <ul>
          <li>Request the seller to fix the issue (typically by installing a radon mitigation system),</li>
          <li>Negotiate a credit or price reduction, or</li>
          <li>Cancel the deal entirely and get your deposit back.</li>
        </ul>

        <p>This contingency is optional, but recommended in areas where radon is common or if the home has a basement or is built on a slab foundation.</p>

        <p><strong>Example:</strong><br>
          You submit an offer on a home and include a 7-day radon contingency. A licensed technician tests the home and finds a level of 6.3 pCi/L. You notify the seller and request a mitigation system. If the seller refuses, you can cancel the offer without penalty.</p>
      `,
        },
      },
      {
        name: 'RadonFromDate',
        tooltip: {
          text: 'The day you’ll start radon testing (usually a 48-hour test). Must happen within your contingency window to allow for results and decisions.',
          more: `
        <p><strong>The Radon Test Date</strong> is when the testing process begins. A licensed radon technician or certified home inspector will place a small electronic monitor or charcoal canister in the home, usually in the lowest livable level (such as a basement or crawl space).</p>

        <p>The test needs to run for at least 48 hours, during which time the home must remain in <strong>"closed conditions"</strong>—meaning windows and doors stay closed as much as possible.</p>

        <ul>
          <li>It's important to schedule this test early, so you have time to get results and decide how to proceed.</li>
          <li>The test will detect whether radon levels are below or above the EPA safety threshold of 4.0 pCi/L.</li>
        </ul>

        <p><strong>Example:</strong><br>
          You schedule the radon test to begin on June 3. The technician retrieves the test on June 5. If the levels are too high, you still have time to request remediation before the contingency window ends.</p>
      `,
        },
      },
      {
        name: 'RadonToDate',
        tooltip: {
          text: 'The final day to act on radon test results. You can back out or request mitigation if unsafe levels are found—after this, you accept the results as-is.',
          more: `
        <p><strong>The Radon Test Revoke Date</strong> is your deadline to act based on the radon test results. If the test shows high radon levels, you can:</p>

        <ul>
          <li>Ask the seller to install a mitigation system,</li>
          <li>Request a price reduction or credit to cover future mitigation, or</li>
          <li>Cancel the purchase and get your earnest money deposit back.</li>
        </ul>

        <p>But you must do this <strong>before the revoke date</strong>. If that date passes and you haven't taken action, the contingency automatically expires and you agree to proceed regardless of the radon levels.</p>

        <p><strong>Example:</strong><br>
          Your offer is accepted on June 1 and includes a 7-day radon contingency. You test the home on June 3 and receive results on June 5. You set June 7 as the revoke date, meaning you must notify the seller of any issues or requests before that day ends. After that, you waive your right to walk away based on radon concerns.</p>
      `,
        },
      },
      {
        name: 'LeadPaintIsSelect',
        tooltip: {
          text: 'Allows you to test for lead-based paint in older homes and cancel or renegotiate if hazardous levels are found.',
          more: `
        <p><strong>Lead-based paint</strong> was commonly used in homes built before 1978, but it can pose serious health risks—especially to children and pregnant individuals. If the paint is peeling, chipping, or disturbed during renovations, it can release toxic lead dust into the home.</p>

        <p>A <strong>Lead Paint Contingency</strong> gives you the right to:</p>
        <ul>
          <li>Have the home professionally tested for lead-based paint, and</li>
          <li>Cancel the contract or request remediation if dangerous levels are found.</li>
        </ul>

        <p>This contingency is particularly important if:</p>
        <ul>
          <li>The home was built before 1978,</li>
          <li>There are young children in your household, or</li>
          <li>You plan to renovate the property.</li>
        </ul>

        <p>In most U.S. states, sellers are legally required to disclose known lead hazards and provide buyers with a federal lead-based paint disclosure form for homes built before 1978.</p>
<p>Please see link below for </p>
<p><a href="https://www.mass.gov/doc/property-transfer-lead-paint-notification-property-transfer-certification-form/download" target="_blank">CHILDHOOD LEAD POISONING PREVENTION PROGRAM (CLPPP) PROPERTY TRANSFER LEAD PAINT NOTIFICATION</a></p>
<p>CLPPP posts lead inspection histories for homes on our <a href="https://www.mass.gov/info-details/find-your-homes-lead-history" target="_blank"><b>Lead Safe Homes</b></a></p>
        <p><strong>Example:</strong>
          <p>You're buying a home built in 1965. You add a lead paint contingency and have a certified inspector conduct a test. If lead is found in deteriorating paint, you can ask the seller to remove it professionally—or walk away from the deal.</p></p>
      `,
        },
      },
      {
        name: 'CustomContingencyIsSelect',
        tooltip: {
          text: '(Optional) Add a specific condition unique to your situation—like selling your current home or getting HOA approval.',
          more: `
        <p>A <strong>Custom Contingency</strong> allows you to include any special condition that must be met for the deal to move forward. This gives you flexibility to protect your interests when standard contingencies don't cover everything you need.</p>

        <p>You can use a custom contingency for situations such as:</p>
        <ul>
          <li>Needing to sell your current home first</li>
          <li>Requiring approval from a homeowners\' association (HOA)</li>
          <li>Waiting for a zoning or permit decision</li>
          <li>Wanting to review specific documents before proceeding</li>
        </ul>

        <p>Just like with other contingencies, if the condition isn\'t met by the deadline you specify, you have the right to cancel the deal and keep your deposit.</p>

        <p><strong>Example:</strong><br>
          You write: "This offer is contingent on the buyer receiving final approval from the condo association within 10 business days." If the HOA denies your application, you can cancel without penalty.</p>
      `,
        },
      },
      {
        name: 'EscalationClauseIsSelect',
        tooltip: {
          text: '(Optional) Automatically raise your offer if competing bids come in—up to a maximum price you set.',
          more: `
        <p>An <strong>Escalation Clause</strong> strengthens your offer in a bidding war by automatically increasing your bid if another buyer makes a higher offer. It helps you stay competitive without overpaying upfront.</p>

        <p><strong>How it works:</strong></p>
        <ul>
          <li>You offer a base price (e.g., $500,000)</li>
          <li>You agree to beat any competing offer by a set increment (e.g., $5,000)</li>
          <li>You set a maximum cap (e.g., up to $540,000)</li>
        </ul>

        <p>The seller must provide proof of the competing offer for your price to increase.</p>

        <p><strong>Example:</strong><br>
          You offer $500,000 with an escalation clause: "$5,000 above any competing offer, up to $540,000." If another buyer offers $525,000, your offer automatically increases to $530,000.</p>

        <p><span style="color: #d9534f;">&#9888; Note:</span> Some sellers prefer clean offers without escalation clauses, so use with care.</p>
      `,
        },
      },
      {
        name: 'EscalationClauseMaximumOfferPrice',
        tooltip: {
          text: 'The highest price you’re willing to offer if other buyers compete. Your offer won’t go above this amount.',
          more: `
        <section class="card mb-3">
  <div class="card-body">
    <h5 class="card-title mb-3">Maximum Offer Price (Escalation Clause)</h5>
    <p class="mb-2">
      This is the absolute maximum amount you’re willing to pay for the property if there are competing offers.
    </p>
    <p class="mb-3">
      The seller’s agent must show proof of a higher offer to trigger your escalation clause, and your offer will increase only as needed—never above your max.
    </p>
    <div class="p-3 border rounded bg-light">
      <h6 class="mb-2">Example</h6>
      <dl class="row mb-0">
        <dt class="col-sm-6">Your base offer</dt>
        <dd class="col-sm-6">$500,000</dd>
        <dt class="col-sm-6">Competing offer</dt>
        <dd class="col-sm-6">$520,000</dd>
        <dt class="col-sm-6">Your Maximum Offer Price</dt>
        <dd class="col-sm-6">$540,000</dd>
      </dl>
      <hr class="my-3">
      <p class="mb-0">
        Your offer will automatically increase to <strong>$525,000</strong> (assuming $5,000 increments),
        but not beyond <strong>$540,000</strong>, even if another offer is higher.
      </p>
    </div>
  </div>
</section>
`,
        },
      },
      {
        name: 'EscalationClauseIncrementAmount',
        tooltip: {
          text: 'The amount you want to beat other offers by. It’s how much your offer increases when a competing offer is received.',
          more: `
       <section class="card mb-3">
  <div class="card-body">
    <h5 class="card-title mb-3">Increment Amount (Escalation Clause)</h5>
    <p class="mb-2">
      The Increment Amount tells the seller how much more you’re willing to offer compared to any competing offer—up to your maximum offer.
    </p>
    <p class="mb-3">
      This ensures your offer is always just slightly more competitive without paying more than necessary. Most buyers set increments between $1,000 and $5,000.
    </p>
    <div class="p-3 border rounded bg-light">
      <h6 class="mb-2">Example</h6>
      <dl class="row mb-0">
        <dt class="col-sm-6">Competing offer</dt>
        <dd class="col-sm-6">$510,000</dd>
        <dt class="col-sm-6">Your base offer</dt>
        <dd class="col-sm-6">$500,000</dd>
        <dt class="col-sm-6">Your chosen increment</dt>
        <dd class="col-sm-6">$5,000</dd>
      </dl>
      <hr class="my-3">
      <p class="mb-0">
        Your offer automatically becomes <strong>$515,000</strong> to beat the other buyer by $5,000 (while still staying within your maximum).
      </p>
    </div>
  </div>
</section>
 `,
        },
      },
      {
        name: 'Address',
        tooltip: {
          text: 'Your current home address—used for the offer paperwork and sometimes by the lender or title company',
          more: `
        <p>Provide your <strong>current residential address</strong> (not the property you’re buying). This may be used by:</p>
        <ul>
          <li>The lender to verify identity</li>
          <li>The escrow/title company to send documents</li>
          <li>The seller to confirm your residence if requested</li>
        </ul>

        <p>Use your <strong>legal primary residence</strong>, even if it’s temporary or out of state.</p>
      `,
        },
      },
      {
        name: 'Co-buyer',
        tooltip: {
          text: 'Let us know if another person is buying the home with you. If yes, we’ll collect their info too.',
          more: `
        <p>If you are purchasing the property <strong>jointly with another person</strong>—such as a spouse, partner, relative, or business partner—you must include them as a co-buyer.</p>
        <ul>
          <li>Their name will appear on the purchase agreement</li>
          <li>They may be responsible for part of the loan or deposit</li>
          <li>They will also need to sign closing documents</li>
        </ul>
        <p>You can add one or more co-buyers depending on how you plan to hold title (e.g., <em>joint tenancy</em> or <em>tenants in common</em>).</p>
      `,
        },
      },
      {
        name: 'Co-buyerAddress',
        tooltip: {
          text: 'The co-buyer’s current home address, used for legal, lending, and document purposes.',
          more: `
        <p>Enter the co-buyer’s <strong>primary residential address</strong>—this should be where they currently live, not the property being purchased. This information is important for:</p>
        <ul>
          <li>Verifying the co-buyer’s identity and residency</li>
          <li>Preparing mortgage and legal documents</li>
          <li>Title and escrow processing</li>
        </ul>
        <p>Even if the co-buyer lives at the same address as you, it should still be entered explicitly.</p>
        <p><strong>Example:</strong><br>
          If the co-buyer lives at <em>456 Oak Street, Apartment 3B, Boston, MA 02116</em>, that full address should be included—even if the primary buyer lives at the same location.</p>
      `,
        },
      },
    ];
  }

  initForm(): FormGroup {
    const form = this.fb.group(
      {
        step0: this.fb.group({
          IHaveEnoughFund: [false, Validators.required],
          IHavePreApproval: [false, Validators.required],
        }),
        step1: this.fb.group({
          PropertyAddress: ['', Validators.required],
          PropertyUsingType: ['', Validators.required],
        }),
        step2: this.fb.group({
          PurchasePrice: ['', Validators.required],
          OfferValidityDate: ['', Validators.required],
          OfferValidityTime: [
            '05:00',
            [
              Validators.required,
              Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/),
            ],
          ],
          BuyerCommissionRate: [
            '2.5',
            [
              Validators.required,
              this.rateRangeValidatorDynamic('PurchasePrice', 3.5),
            ],
          ],
          OfferValidityAmPm: ['PM', Validators.required],
          PayOptionType: ['', Validators.required],
          DownPayment: [
            '',
            [
              Validators.required,
              Validators.min(0),
              Validators.max(100),
              Validators.pattern(/^\d{1,3}([.,]\d{1,2})?$/),
            ],
          ],
        }),
        step3: this.fb.group({
          InitialDeposit: ['', Validators.required],
          AdditionalDeposit: ['', Validators.required],
        }),
        step4: this.fb.group({
          PSSignDate: ['', Validators.required],
          ClosingDate: ['', Validators.required],
          ClosingTime: [
            '05:00',
            [
              Validators.required,
              Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/),
            ],
          ],
          ClosingAmPm: ['PM', Validators.required],
        }),
        step5: this.fb.group({
          PreApprovalDocuments: [null, Validators.required],
          CheckDocuments: [null],
        }),
        step6: this.fb.group({
          Inspection: this.fb.group({
            IsSelect: [null, Validators.required],
            FromDate: [null],
            ToDate: [null],
            IsView: [false],
            IsDefectAllowance: [false],
            DefectAllowance: [null],
          }),
          Mortgage: this.fb.group({
            IsSelect: [null, Validators.required],
            FromDate: [null],
            ToDate: [null],
          }),
          Pest: this.fb.group({
            IsSelect: [null, Validators.required],
            FromDate: [null],
            ToDate: [null],
          }),
          Radon: this.fb.group({
            IsSelect: [null, Validators.required],
            FromDate: [null],
            ToDate: [null],
          }),
          LeadPaint: this.fb.group({
            IsSelect: [null, Validators.required],
            IsView: [false],
          }),
        }),
        step7: this.fb.group({
          CustomContingency: this.fb.group({
            IsSelect: [false, Validators.required],
            Address: [''],
          }),
          EscalationClause: this.fb.group({
            IsSelect: [null, Validators.required],
            MaximumOfferPrice: [''],
            IncrementAmount: [''],
          }),
        }),
        step8: this.fb.group({
          FirstName: [this.userProfile?.FirstName, Validators.required],
          LastName: [this.userProfile?.LastName, Validators.required],
          Email: [this.userProfile?.Email, Validators.required],
          PhoneNumber: [this.userProfile?.PhoneNumber, Validators.required],
          WillBuyWithSomeoneElse: [null, Validators.required],
          Address: [this.userProfile?.Address, Validators.required],
          SignatureImage: [''],
          SignedAt: [null],
          CoBuyer: this.fb.group({
            FirstName: [''],
            LastName: [''],
            Email: [''],
            PhoneNumber: [''],
            IsSameAddressWithBuyer: [true],
            Address: [''],
          }),
        }),
        step9: this.fb.group({
          ReferralSource: ['', Validators.required],
          ReferralSourceOther: [''],
        }),
      },
      { validators: [this.maxOfferNotExceedPurchase()] }
    );
    this.setupDynamicValidations(form);
    this.offerValidityDateValueChanges(form);
    this.setDefaultFormValues(form);
    this.getUserProfile(form);
    this.subscribePurchasePriceChange(form);
    return form;
  }

  subscribePurchasePriceChange(form: FormGroup) {
    form.get('step2.PurchasePrice')?.valueChanges.subscribe(() => {
      this.setDefaultAdditionalDeposit(form);
    });

    form.get('step3.InitialDeposit')?.valueChanges.subscribe(() => {
      this.setDefaultAdditionalDeposit(form);
    });
  }

  rateRangeValidatorDynamic(
    purchasePriceControlName: string,
    max: number
  ): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.parent) return null;
      const purchasePriceCtrl = control.parent.get(purchasePriceControlName);
      const purchasePrice = this.convertPriceToNumber(
        purchasePriceCtrl?.value || 0
      );

      const ceilTo = (val: number, decimals = 2) =>
        Math.ceil(val * 10 ** decimals) / 10 ** decimals;

      const raw =
        purchasePrice > 0 ? (this.opentrueRate / purchasePrice) * 100 : 0;
      const min = ceilTo(raw, 2);
      const value = Number(control.value);

      if (isNaN(value)) return { invalidNumber: true };
      if (value < min || value > max) {
        return { rangeError: { min, max, actual: value } };
      }
      return null;
    };
  }

  rateRangeValidator(min: number, max: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value == null || control.value === '') {
        return null;
      }

      const value = parseFloat(control.value.toString().replace(',', '.'));

      if (isNaN(value) || value < min || value > max) {
        return { rateOutOfRange: { min, max } };
      }
      return null;
    };
  }

  calculateCommissionRate(form: FormGroup) {
    let offerPrice = this.convertPriceToNumber(
      form.get('step2.PurchasePrice')?.value
    );
    let rate = Number(
      this.regexNumber(form.get('step2.BuyerCommissionRate')?.value)
    );

    if (offerPrice == 0) return 0;
    return this.calcRebate(offerPrice, rate);
  }

  calcRebate(offerPrice: number, rateInput: string | number): number {
    const parsed = parseFloat(String(rateInput).replace(',', '.'));

    const raw = offerPrice * (parsed / 100) - 1500;

    const rebate = Math.max(0, raw);

    return rebate;
  }

  getCommissionRateText(form: FormGroup) {
    const raw = this.regexNumber(form.get('step2.BuyerCommissionRate')?.value);
    const sanitized = raw.replace(',', '.').replace(/[^0-9.]/g, '');
    const rate = parseFloat(sanitized);

    let rebate = this.calculateCommissionRate(form);

    const rebateFormatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(rebate!);

    const returnText = `Default is 2.5% and can be adjusted. Based on ${rate}%, you’ll receive ${rebateFormatted} as your rebate.`;

    if (rate < 2) return `${returnText} We don’t recommend going below 2%.`;

    if (rate > 3)
      return `${returnText} We don’t recommend going above 3% —it can make your offer less desirable.`;

    return returnText;
  }

  regexNumber(value: string): string {
    if(value === null)
      return '';

    value = value.replace(/[^0-9.]/g, '');
    const firstDotIndex = value.indexOf('.');
    if (firstDotIndex !== -1) {
      value =
        value.slice(0, firstDotIndex + 1) +
        value.slice(firstDotIndex + 1).replace(/\./g, '');
    }

    const regex = /^\d{0,1}(\.\d{0,1})?$/;
    if (!regex.test(value)) {
      value = value.slice(0, -1);
    }
    return value;
  }

  onBuyerCommissionRateInput(event: any, form: FormGroup): void {
    const inputElement = event.target as HTMLInputElement;
    let value = inputElement.value;

    value = this.regexNumber(value);

    inputElement.value = value;

    const cursorPosition = inputElement.value.length;
    setTimeout(() => {
      inputElement.setSelectionRange(cursorPosition, cursorPosition);
    });
    if (value === '') form.get('step2.BuyerCommissionRate')?.setValue(0);

    this.getCommissionRateText(form);
  }

  private offerValidityDateValueChanges(offerForm: FormGroup) {
    offerForm
      .get('step2.OfferValidityDate')
      ?.valueChanges.subscribe((offerDate: Date) => {
        if (offerDate && offerDate.getFullYear() >= new Date().getFullYear()) {
          offerForm.get('step4.PSSignDate')?.setValue(
            this.addDynamicDays(offerDate, 9, {
              business: true,
              asString: true,
            })
          );

          var psDate = new Date(offerForm.get('step4.PSSignDate')?.value);
          offerForm.get('step4.ClosingDate')?.setValue(
            this.addDynamicDays(psDate, 30, {
              business: true,
              asString: true,
            })
          );
          offerForm.get('step6.Mortgage.FromDate')?.setValue(
            this.addDynamicDays(psDate, 1, {
              asString: true,
            })
          );
          offerForm.get('step6.Mortgage.ToDate')?.setValue(
            this.addDynamicDays(psDate, 7, {
              asString: true,
            })
          );
          offerForm.get('step6.Inspection.FromDate')?.setValue(
            this.addDynamicDays(offerDate, 4, {
              asString: true,
            })
          );
          offerForm.get('step6.Inspection.ToDate')?.setValue(
            this.addDynamicDays(offerDate, 8, {
              asString: true,
            })
          );
          offerForm.get('step6.Pest.FromDate')?.setValue(
            this.addDynamicDays(offerDate, 4, {
              asString: true,
            })
          );
          offerForm.get('step6.Pest.ToDate')?.setValue(
            this.addDynamicDays(offerDate, 8, {
              asString: true,
            })
          );
          offerForm.get('step6.Radon.FromDate')?.setValue(
            this.addDynamicDays(offerDate, 4, {
              asString: true,
            })
          );
          offerForm.get('step6.Radon.ToDate')?.setValue(
            this.addDynamicDays(offerDate, 8, {
              asString: true,
            })
          );
        }
      });

    offerForm.get('step2.PurchasePrice')?.valueChanges.subscribe(() => {
      offerForm.get('step2.BuyerCommissionRate')?.updateValueAndValidity();
    });
  }

  canEditStatus(statusKey?: string): boolean {
    return !!statusKey && EDITABLE_STATUSES.has(statusKey.toUpperCase());
  }

  setDefaultFormValues(offerForm: FormGroup) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    let initalDeposit = 1000;

    offerForm.get('step2.OfferValidityDate')?.setValue(tomorrow);
    offerForm.get('step3.InitialDeposit')?.setValue(initalDeposit);
  }

  setDefaultAdditionalDeposit(offerForm: FormGroup) {
    let purchasePrice = this.convertPriceToNumber(
      offerForm.get('step2.PurchasePrice')?.value
    );
    let initalDeposit = this.convertPriceToNumber(
      offerForm.get('step3.InitialDeposit')?.value
    );

    var additional = (purchasePrice * 5) / 100 - initalDeposit;
    offerForm.get('step3.AdditionalDeposit')?.setValue(additional);

    return offerForm;
  }

  toNum = (v: any) => Number(String(v ?? '').replace(/[^\d.-]/g, ''));

  maxOfferNotExceedPurchase(): ValidatorFn {
    return (form: AbstractControl) => {
      const purchaseCtrl = form.get('step2.PurchasePrice');
      const isSelectCtrl = form.get('step7.EscalationClause.IsSelect');
      const maxCtrl = form.get('step7.EscalationClause.MaximumOfferPrice');
      if (!purchaseCtrl || !maxCtrl) return null;

      const purchase = this.toNum(purchaseCtrl.value);
      const maxOffer = this.toNum(maxCtrl.value);
      if (isNaN(purchase) || isNaN(maxOffer)) return null;

      if (!isSelectCtrl?.value) return null;

      if (maxOffer <= purchase) {
        maxCtrl.setErrors({
          ...(maxCtrl.errors || {}),
          maxByPurchase: { max: purchase, actual: maxOffer },
        });
      } else if (maxCtrl.hasError('maxByPurchase')) {
        const { maxByPurchase, ...rest } = maxCtrl.errors!;
        maxCtrl.setErrors(Object.keys(rest).length ? rest : null);
      }
      return null;
    };
  }

 purchasePrice(form:FormGroup): number {
  return this.convertPriceToNumber(
    form.get('step2.PurchasePrice')?.value
  ) || 0;
}

 downPaymentRate(form:FormGroup): number {
  const v = form.get('step2.DownPayment')?.value;
  return typeof v === 'number' && isFinite(v) ? v : Number(v) || 0;
}

 downPaymentAmount(form:FormGroup): number {
  return this.purchasePrice(form) * (this.downPaymentRate(form) / 100);
}

 loanAmount(form:FormGroup): number {
  return this.purchasePrice(form) - this.downPaymentAmount(form);
}

  getUserProfile(fb: FormGroup): void {
    if (this.authService.isAuthenticated) {
      this.authService.getUserProfile().subscribe((res) => {
        if (res.Success) {
          this.userProfile = res.Result;
          fb.get('step8')?.patchValue({
            FirstName: this.userProfile?.FirstName,
            LastName: this.userProfile?.LastName,
            PhoneNumber: this.userProfile?.PhoneNumber,
            Address: this.userProfile?.Address,
            Email: this.userProfile?.Email,
          });
        }
      });
    }
  }
  // -------------------- Address Helper --------------------
  getForPlaceAddress(
    comp: any[] | undefined,
    type: string,
    which: 'long_name' | 'short_name' = 'long_name'
  ): string | undefined {
    return comp?.find((c) => c.types.includes(type))?.[which];
  }

  formatAddress(place: any, opts?: { hideUS?: boolean }): string {
    const c = place.address_components ?? [];

    const streetNumber = this.getForPlaceAddress(c, 'street_number'); // 233
    const route =
      this.getForPlaceAddress(c, 'route', 'short_name') ||
      this.getForPlaceAddress(c, 'route'); // W Central St

    const city =
      this.getForPlaceAddress(c, 'locality') ||
      this.getForPlaceAddress(c, 'postal_town') ||
      this.getForPlaceAddress(c, 'sublocality') ||
      this.getForPlaceAddress(c, 'administrative_area_level_3');
    const state = this.getForPlaceAddress(
      c,
      'administrative_area_level_1',
      'short_name'
    ); // MA
    const zip = this.getForPlaceAddress(c, 'postal_code'); // 01760
    const zip4 = this.getForPlaceAddress(c, 'postal_code_suffix'); // 3757 (opsiyonel)

    // line1: "233 W Central St"
    const line1 = [streetNumber, route].filter(Boolean).join(' ');

    // line2: "Natick, MA 01760-3757"
    //const zipFull = [zip, zip4].filter(Boolean).join('-');
    const line2 = [city, state, zip].filter(Boolean).join(', ');

    return [line1, line2].filter(Boolean).join(', ');
  }

  // -------------------- End Address Helper --------------------

  findTooltipData(type: string) {
    return this.getTooltipField().find((t) => t.name === type)?.tooltip;
  }

  splitFullName(fullName: string, isReturnName: boolean): string {
    const parts = fullName.trim().split(' ');

    if (parts.length === 1) {
      if (isReturnName) return parts[0];
      else return '';
    } else {
      if (isReturnName) return parts.slice(0, -1).join(' ');
      else return parts[parts.length - 1];
    }
  }

  /** --------------------------------
   *  DYNAMIC VALIDATION
   *--------------------------------*/
  private setupDynamicValidations(form: FormGroup, isDetail = false) {
    const step9 = form.get('step9') as FormGroup;
    const referralSource = step9.get('ReferralSource');
    const referralOther = step9.get('ReferralSourceOther');
    if (isDetail) {
      referralSource?.clearValidators();
      referralOther?.clearValidators();
    } else {
      referralSource?.valueChanges.subscribe((value) => {
        if (value === 'other') {
          referralOther?.setValidators([Validators.required]);
        } else {
          referralOther?.clearValidators();
        }
        referralOther?.updateValueAndValidity();
      });
    }

    const configs = [
      {
        path: 'step6.Inspection',
        trigger: 'IsSelect',
        fields: ['FromDate', 'ToDate', 'IsView'],
      },
      {
        path: 'step6.Inspection',
        trigger: 'IsDefectAllowance',
        fields: ['DefectAllowance'],
      },
      {
        path: 'step6.Mortgage',
        trigger: 'IsSelect',
        fields: ['FromDate', 'ToDate'],
      },
      {
        path: 'step6.Pest',
        trigger: 'IsSelect',
        fields: ['FromDate', 'ToDate'],
      },
      {
        path: 'step6.Radon',
        trigger: 'IsSelect',
        fields: ['FromDate', 'ToDate'],
      },
      {
        path: 'step6.LeadPaint',
        trigger: 'IsSelect',
        fields: ['IsView'],
      },
      {
        path: 'step7.CustomContingency',
        trigger: 'IsSelect',
        fields: ['Address'],
      },
      {
        path: 'step7.EscalationClause',
        trigger: 'IsSelect',
        fields: ['MaximumOfferPrice', 'IncrementAmount'],
      },
    ];
    configs.forEach((cfg) =>
      this.bindDynamicValidation(
        form.get(cfg.path) as FormGroup,
        cfg.trigger,
        cfg.fields
      )
    );

    if (!isDetail) {
      const cc = form.get('step7.CustomContingency') as FormGroup | null;
      const isSelect = cc?.get('IsSelect');
      const address = cc?.get('Address');
      const maxLen140 = Validators.maxLength(140);

      const apply = (on: boolean) => {
        if (!address) return;
        if (on) {
          address.addValidators(maxLen140);
        } else {
          address.removeValidators(maxLen140);
        }
        address.updateValueAndValidity({ emitEvent: false });
      };

      apply(!!isSelect?.value);

      isSelect?.valueChanges.subscribe((v) => apply(!!v));
    }

    const step2 = form.get('step2') as FormGroup;
    step2.get('PayOptionType')?.valueChanges.subscribe((val) => {
      const down = step2.get('DownPayment');
      if (val === 'Loan') down?.setValidators([Validators.required]);
      else down?.clearValidators();
      down?.updateValueAndValidity();
    });

    const step8 = form.get('step8') as FormGroup;
    const willBuy = step8.get('WillBuyWithSomeoneElse');
    const coBuyer = step8.get('CoBuyer') as FormGroup;
    willBuy?.valueChanges.subscribe((val) => {
      ['FirstName', 'LastName', 'Email', 'PhoneNumber'].forEach((ctrl) => {
        const field = coBuyer.get(ctrl);
        if (val === true) field?.setValidators([Validators.required]);
        else field?.clearValidators();
        field?.updateValueAndValidity();
      });
    });
    coBuyer.get('IsSameAddressWithBuyer')?.valueChanges.subscribe((val) => {
      const addr = coBuyer.get('Address');
      if (val) addr?.clearValidators();
      else addr?.setValidators([Validators.required]);
      addr?.updateValueAndValidity();
    });
  }

  private bindDynamicValidation(
    parent: FormGroup,
    trigger: string,
    requiredFields: string[]
  ) {
    parent.get(trigger)?.valueChanges.subscribe((selected) => {
      requiredFields.forEach((field) => {
        const ctrl = parent.get(field);
        if (!ctrl) return;
        if (selected) {
          if (field === 'IsView') ctrl.setValidators([Validators.requiredTrue]);
          else ctrl.setValidators([Validators.required]);
        } else ctrl.clearValidators();
        ctrl.updateValueAndValidity();
      });
    });
  }

  onDownPaymentInput(event: any): void {
    const inputElement = event.target as HTMLInputElement;
    let value = inputElement.value;

    value = value.replace(/\D/g, '');

    if (value.length > 2) {
      value = value.slice(0, 2);
    }

    const number = Number(value);

    if (!isNaN(number)) {
      inputElement.value = number.toString();
    } else {
      inputElement.value = '';
    }

    const cursorPosition = inputElement.value.length - 1;
    setTimeout(() => {
      inputElement.setSelectionRange(cursorPosition, cursorPosition);
    });
  }

  onDateInput(event: Event, formPath: string): string {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');

    if (value.length > 8) value = value.slice(0, 8);

    const parts = [];
    if (value.length >= 2) parts.push(value.slice(0, 2)); // MM
    if (value.length >= 4) parts.push(value.slice(2, 4)); // DD
    if (value.length > 4) parts.push(value.slice(4)); // YYYY
    else if (value.length > 2) parts.push(value.slice(2)); // D

    return parts.join('/');
  }

  isWeekday = (d: Date | null): boolean => {
    const day = (d || new Date()).getDay();
    return day !== 0 && day !== 6;
  };

  addDynamicDays(
    startDate: Date,
    daysToAdd: number,
    options?: { business?: boolean; asString?: boolean }
  ): Date | string {
    const result = new Date(startDate);

    result.setDate(result.getDate() + daysToAdd);

    if (options?.business) {
      const day = result.getDay();
      if (day === 6) {
        result.setDate(result.getDate() + 2);
      } else if (day === 0) {
        result.setDate(result.getDate() + 1);
      }
    }

    if (options?.asString) {
      return result.toISOString();
    }

    return result;
  }

  patchOfferForm(
    data: GetOfferDetailResponseModel,
    isDetail = false
  ): FormGroup {
    const offerForm = this.fb.group(
      {
        step1: this.fb.group({
          PropertyAddress: [data.PropertyAddress, Validators.required],
          PropertyUsingType: [data.PropertyUsingTypeKey, Validators.required],
        }),
        step2: this.fb.group({
          PurchasePrice: [data.PurchasePrice, Validators.required],
          OfferValidityDate: [data.OfferValidityDate, Validators.required],
          OfferValidityTime: [
            this.getClosingTime(data.OfferValidityTime),
            Validators.required,
          ],
          OfferValidityAmPm: [
            this.getAmPmFromTime(data.OfferValidityTime),
            Validators.required,
          ],
          BuyerCommissionRate: [
            data.BuyerCommissionRate,
            [
              Validators.required,
              this.rateRangeValidatorDynamic('PurchasePrice', 3.5),
            ],
          ],
          PayOptionType: [data.PayOptionTypeKey, Validators.required],
          DownPayment: [
            data.DownPayment.toString(),
            [
              Validators.required,
              Validators.min(0),
              Validators.max(100),
              Validators.pattern(/^\d{1,3}([.,]\d{1,2})?$/),
            ]
          ],
        }),
        step3: this.fb.group({
          InitialDeposit: [data.InitialDeposit, Validators.required],
          AdditionalDeposit: [data.AdditionalDeposit, Validators.required],
        }),
        step4: this.fb.group({
          PSSignDate: [data.PSSignDate, Validators.required],
          ClosingDate: [data.ClosingDate, Validators.required],
          ClosingTime: [
            this.getClosingTime(data.ClosingTime),
            Validators.required,
          ],
          ClosingAmPm: [
            this.getAmPmFromTime(data.ClosingTime),
            Validators.required,
          ],
        }),
        step5: this.fb.group({
          PreApprovalDocuments: [
            data.PreApprovalDocuments,
            Validators.required,
          ],
          CheckDocuments: [data.CheckDocuments],
        }),
        step6: this.fb.group({
          Inspection: this.fb.group({
            IsSelect: [
              data.ContingencyData?.Inspection?.IsSelect,
              Validators.required,
            ],
            IsView: [data.ContingencyData?.Inspection?.IsSelect ?? false],
            FromDate: [data.ContingencyData?.Inspection?.FromDate],
            ToDate: [data.ContingencyData?.Inspection?.ToDate],
            IsDefectAllowance: [
              data.ContingencyData?.Inspection?.IsDefectAllowance ?? false,
            ],
            DefectAllowance: [
              data.ContingencyData?.Inspection?.DefectAllowance,
            ],
          }),
          Mortgage: this.fb.group({
            IsSelect: [
              data.ContingencyData?.Mortgage?.IsSelect,
              Validators.required,
            ],
            FromDate: [data.ContingencyData?.Mortgage?.FromDate],
            ToDate: [data.ContingencyData?.Mortgage?.ToDate],
          }),
          Pest: this.fb.group({
            IsSelect: [
              data.ContingencyData?.Pest?.IsSelect,
              Validators.required,
            ],
            FromDate: [data.ContingencyData?.Pest?.FromDate],
            ToDate: [data.ContingencyData?.Pest?.ToDate],
          }),
          Radon: this.fb.group({
            IsSelect: [
              data.ContingencyData?.Radon?.IsSelect,
              Validators.required,
            ],
            FromDate: [data.ContingencyData?.Radon?.FromDate],
            ToDate: [data.ContingencyData?.Radon?.ToDate],
          }),
          LeadPaint: this.fb.group({
            IsSelect: [
              data.ContingencyData?.LeadPaint?.IsSelect,
              Validators.required,
            ],
            IsView: [data.ContingencyData?.LeadPaint?.IsSelect ?? false],
          }),
        }),
        step7: this.fb.group({
          CustomContingency: this.fb.group({
            IsSelect: [
              data.ContingencyData?.CustomContingency?.IsSelect,
              Validators.required,
            ],
            Address: [data.ContingencyData?.CustomContingency?.Address],
          }),
          EscalationClause: this.fb.group({
            IsSelect: [
              data.EscalationClause?.IsSelect ?? false,
              Validators.required,
            ],
            MaximumOfferPrice: [data.EscalationClause?.MaximumOfferPrice],
            IncrementAmount: [data.EscalationClause?.IncrementAmount],
          }),
        }),
        step8: this.fb.group({
          FirstName: [
            data.Buyer?.FirstName ?? this.userProfile?.FirstName,
            Validators.required,
          ],
          LastName: [
            data.Buyer?.LastName ?? this.userProfile?.LastName,
            Validators.required,
          ],
          Email: [
            data.Buyer?.Email ?? this.userProfile?.Email,
            Validators.required,
          ],
          PhoneNumber: [
            data.Buyer?.PhoneNumber ?? this.userProfile?.PhoneNumber,
            Validators.required,
          ],
          WillBuyWithSomeoneElse: [
            data.Buyer?.WillBuyWithSomeoneElse,
            Validators.required,
          ],
          Address: [
            data.Buyer?.Address ?? this.userProfile?.Address,
            Validators.required,
          ],
          CoBuyer: this.fb.group({
            FirstName: [data.CoBuyer?.FirstName],
            LastName: [data.CoBuyer?.LastName],
            Email: [data.CoBuyer?.Email],
            PhoneNumber: [data.CoBuyer?.PhoneNumber],
            IsSameAddressWithBuyer: [data.CoBuyer?.IsSameAddressWithBuyer],
            Address: [data.CoBuyer?.Address],
          }),
        }),
        step9: this.fb.group({
          ReferralSource: ['', Validators.required],
          ReferralSourceOther: [null],
        }),
      },
      { validators: [this.maxOfferNotExceedPurchase()] }
    );

    this.setupDynamicValidations(offerForm, isDetail);
    this.offerValidityDateValueChanges(offerForm);
    return offerForm;
  }

  getAmPmFromTime(time: string): 'AM' | 'PM' {
    if (!time) return 'AM';

    const upperTime = time.toUpperCase();
    if (upperTime.includes('AM')) return 'AM';
    if (upperTime.includes('PM')) return 'PM';
    return 'PM';
  }

  convertPriceToNumber(price: string | null | undefined): number {
    if (price === null || price === undefined || price === '') {
      return 0;
    }

    let cleaned = price.toString().replace(/[^0-9.,]/g, '');

    cleaned = cleaned.replace(',', '.');

    const num = Number(cleaned);

    if (isNaN(num)) return 0;

    return num;
  }

  getClosingTime(time: string) {
    return time.split(' ')[0];
  }

  convertToModel(
    offerForm: FormGroup,
    selectedPreApprovalFiles: AttachmentModel[],
    selectedFiles: AttachmentModel[]
  ): OfferRequestModel {
    const formValue = offerForm.value;

    return {
      PropertyUsingTypeKey: formValue.step1.PropertyUsingType,
      PropertyAddress: formValue.step1.PropertyAddress,
      PurchasePrice: this.convertPriceToNumber(formValue.step2.PurchasePrice),
      OfferValidityDate: formValue.step2.OfferValidityDate
        ? new Date(formValue.step2.OfferValidityDate).toISOString()
        : null,
      OfferValidityTime:
        formValue.step2.OfferValidityTime +
        ' ' +
        formValue.step2.OfferValidityAmPm,
      PayOptionTypeKey: formValue.step2.PayOptionType,
      BuyerCommissionRate: formValue.step2.BuyerCommissionRate,
      DownPayment: this.convertPriceToNumber(formValue.step2.DownPayment),
      InitialDeposit: this.convertPriceToNumber(formValue.step3.InitialDeposit),
      AdditionalDeposit: this.convertPriceToNumber(
        formValue.step3.AdditionalDeposit
      ),
      PSSignDate: formValue.step4.PSSignDate
        ? new Date(formValue.step4.PSSignDate).toISOString()
        : null,
      ClosingDate: formValue.step4.ClosingDate
        ? new Date(formValue.step4.ClosingDate).toISOString()
        : null,
      ClosingTime:
        formValue.step4.ClosingTime + ' ' + formValue.step4.ClosingAmPm,
      PreApprovalDocuments: selectedPreApprovalFiles,
      CheckDocuments: selectedFiles,
      ContingencyData: {
        Mortgage: {
          IsSelect: formValue.step6.Mortgage.IsSelect || false,
          FromDate: new Date(formValue.step6.Mortgage.FromDate).toISOString(),
          ToDate: new Date(formValue.step6.Mortgage.ToDate).toISOString(),
        },
        Inspection: {
          IsSelect: formValue.step6.Inspection.IsSelect || false,
          FromDate: new Date(formValue.step6.Inspection.FromDate).toISOString(),
          ToDate: new Date(formValue.step6.Inspection.ToDate).toISOString(),
          IsDefectAllowance:
            formValue.step6.Inspection.IsDefectAllowance || false,
          DefectAllowance: this.convertPriceToNumber(
            formValue.step6.Inspection.DefectAllowance
          ),
        },
        Pest: {
          IsSelect: formValue.step6.Pest.IsSelect || false,
          FromDate: new Date(formValue.step6.Pest.FromDate).toISOString(),
          ToDate: new Date(formValue.step6.Pest.ToDate).toISOString(),
        },
        Radon: {
          IsSelect: formValue.step6.Radon.IsSelect || false,
          FromDate: new Date(formValue.step6.Radon.FromDate).toISOString(),
          ToDate: new Date(formValue.step6.Radon.ToDate).toISOString(),
        },
        LeadPaint: {
          IsSelect: formValue.step6.LeadPaint.IsSelect || false,
        },
        CustomContingency: {
          IsSelect: formValue.step7.CustomContingency.IsSelect || false,
          Address: formValue.step7.CustomContingency.Address,
        },
      },
      EscalationClause: {
        IsSelect: formValue.step7.EscalationClause.IsSelect,
        MaximumOfferPrice: this.convertPriceToNumber(
          formValue.step7.EscalationClause.MaximumOfferPrice
        ),
        IncrementAmount: this.convertPriceToNumber(
          formValue.step7.EscalationClause.IncrementAmount
        ),
      },
      Buyer: {
        WillBuyWithSomeoneElse: formValue.step8.WillBuyWithSomeoneElse,
        FirstName: formValue.step8.FirstName,
        LastName: formValue.step8.LastName,
        Email: formValue.step8.Email,
        PhoneNumber: formValue.step8.PhoneNumber,
        Address: formValue.step8.Address,
        FullName: `${formValue.step8.FirstName} ${formValue.step8.LastName}`,
      },
      CoBuyer: {
        FirstName: formValue.step8.CoBuyer.FirstName,
        LastName: formValue.step8.CoBuyer.LastName,
        Email: formValue.step8.CoBuyer.Email,
        PhoneNumber: formValue.step8.CoBuyer.PhoneNumber,
        IsSameAddressWithBuyer: formValue.step8.CoBuyer.IsSameAddressWithBuyer,
        Address: formValue.step8.CoBuyer.Address,
        FullName: `${formValue.step8.CoBuyer.FirstName} ${formValue.step8.CoBuyer.LastName}`,
      },
    } as OfferRequestModel;
  }

  convertToModelForDraft(
    offerForm: FormGroup,
    selectedPreApprovalFiles?: AttachmentModel[] | null,
    selectedFiles?: AttachmentModel[] | null
  ): OfferRequestModel {
    const formValue = offerForm.value;

    return {
      PropertyAddress: formValue.step1.PropertyAddress,
      PropertyUsingTypeKey: formValue.step1.PropertyUsingType,
      PurchasePrice: this.convertPriceToNumber(
        formValue.step2.PurchasePrice?.toString()
      ),
      OfferValidityDate: formValue.step2.OfferValidityDate,
      OfferValidityTime:
        formValue.step2.OfferValidityTime + formValue.step2.OfferValidityAmPm,
      PayOptionTypeKey: formValue.step2.PayOptionType,
      BuyerCommissionRate: formValue.step2.BuyerCommissionRate,
      DownPayment: formValue.step2.DownPayment,
      InitialDeposit: this.convertPriceToNumber(
        formValue.step3.InitialDeposit?.toString()
      ),
      AdditionalDeposit: this.convertPriceToNumber(
        formValue.step3.AdditionalDeposit?.toString()
      ),
      PSSignDate: formValue.step4.PSSignDate,
      ClosingDate: formValue.step4.ClosingDate,
      ClosingTime: formValue.step4.ClosingTime + formValue.step4.ClosingAmPm,
      PreApprovalDocuments: selectedPreApprovalFiles,
      CheckDocuments: selectedFiles,
      ContingencyData: {
        Mortgage: {
          IsSelect: formValue.step6.Mortgage.IsSelect || false,
          FromDate: formValue.step6.Mortgage.FromDate,
          ToDate: formValue.step6.Mortgage.ToDate,
        },
        Inspection: {
          IsSelect: formValue.step6.Inspection.IsSelect || false,
          FromDate: formValue.step6.Inspection.FromDate,
          ToDate: formValue.step6.Inspection.ToDate,
          IsDefectAllowance: formValue.step6.Inspection.IsDefectAllowance,
          DefectAllowance: formValue.step6.Inspection.DefectAllowance,
        },
        Pest: {
          IsSelect: formValue.step6.Pest.IsSelect || false,
          FromDate: formValue.step6.Pest.FromDate,
          ToDate: formValue.step6.Pest.ToDate,
        },
        Radon: {
          IsSelect: formValue.step6.Radon.IsSelect || false,
          FromDate: formValue.step6.Radon.FromDate,
          ToDate: formValue.step6.Radon.ToDate,
        },
        LeadPaint: {
          IsSelect: formValue.step6.LeadPaint.IsSelect || false,
        },
        CustomContingency: {
          IsSelect: formValue.step7.CustomContingency.IsSelect,
          Address: formValue.step7.CustomContingency.Address,
        },
      },
      EscalationClause: {
        IsSelect: formValue.step7.EscalationClause.IsSelect,
        MaximumOfferPrice: this.convertPriceToNumber(
          formValue.step7.EscalationClause.MaximumOfferPrice?.toString()
        ),
        IncrementAmount: this.convertPriceToNumber(
          formValue.step7.EscalationClause.IncrementAmount?.toString()
        ),
      },
      Buyer: {
        WillBuyWithSomeoneElse: formValue.step8.WillBuyWithSomeoneElse,
        FirstName: formValue.step8.FirstName,
        LastName: formValue.step8.LastName,
        Email: formValue.step8.Email,
        PhoneNumber: formValue.step8.PhoneNumber,
        Address: formValue.step8.Address,
        FullName: `${formValue.step8.FirstName} ${formValue.step8.LastName}`,
        SignatureImage: formValue.step8.SignatureImage,
      },
      CoBuyer: {
        FirstName: formValue.step8.CoBuyer.FirstName,
        LastName: formValue.step8.CoBuyer.LastName,
        Email: formValue.step8.CoBuyer.Email,
        PhoneNumber: formValue.step8.CoBuyer.PhoneNumber,
        IsSameAddressWithBuyer: formValue.step8.CoBuyer.IsSameAddressWithBuyer,
        Address: formValue.step8.CoBuyer.Address,
        FullName: `${formValue.step8.CoBuyer.FirstName} ${formValue.step8.CoBuyer.LastName}`,
      },
      ReferralSource: formValue.ReferralSource,
      ReferralSourceOther: formValue.ReferralSourceOther,
    } as OfferRequestModel;
  }

  uploadNewAttachments(attachments: AttachmentModel[], type: string) {
    const alreadyUploaded = attachments.filter((x) => !!x.DocumentId);

    const newFiles = attachments.filter((x) => !x.DocumentId);

    if (newFiles.length === 0) {
      return of(attachments);
    }

    const uploadRequests = newFiles.map((f) => {
      const payload: AddDocumentRequestModel = {
        File: f.File ?? '',
        FileName: f.FileName ?? '',
        ContentType: f.ContentType,
        TypeKey: type,
      };

      return this.documentService.add(payload).pipe(
        map((res) => {
          if (res.Success) {
            return {
              ...f,
              DocumentId: res.Result,
              File: '',
            } as AttachmentModel;
          } else {
            return f;
          }
        }),
        catchError(() => of(f))
      );
    });

    return forkJoin(uploadRequests).pipe(
      map((uploadedNewFiles) => {
        return [...alreadyUploaded, ...uploadedNewFiles];
      })
    );
  }
}
