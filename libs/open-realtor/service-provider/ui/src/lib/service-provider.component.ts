import { AfterViewInit, Component, ElementRef, QueryList, ViewChildren } from '@angular/core';

@Component({
    selector: 'app-service-provider',
    templateUrl: './service-provider.component.html'
})

export class ServiceProviderComponent implements AfterViewInit {
    @ViewChildren('cardRef') cards!: QueryList<ElementRef>;

    mortgageList = [
        {
            name: 'Arthur McCue',
            company: 'Berkshire Bank',
            mail: 'AMcCue@berkshirebank.com',
            phone: '(978) 886-4444',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Colin Barden',
            company: 'Members Mortgage Co., Inc',
            mail: 'colin@membersmortgage.com',
            phone: ' (800) 316-9790',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        }
        , {
            name: 'Bryan Kurzman',
            company: 'Leader Bank',
            mail: 'bkurzman@leaderbank.com',
            phone: '(617) 306-9966',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        }, {
            name: 'Robert Cahill',
            company: 'Leader Bank',
            mail: 'rcahill@leaderbank.com',
            phone: '(781) 589-8756',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Indy Johar',
            company: 'Draper and Kramer Mortgage Corp',
            mail: 'indy@dkmortgage.com',
            phone: '(508) 982-6323',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Sean McCarthy',
            company: 'Salem Five',
            mail: 'sean.mccarthy@salemfive.com',
            phone: '(781) 983-7216',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Daisy Familia',
            company: 'Harvard University ECU',
            mail: 'daisy_familia@harvard.edu',
            phone: '(617) 432-1117',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Jim Hanewich',
            company: 'Bank 5',
            mail: 'james.hanewich@bankfive.com',
            phone: '(508) 878-5385',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'David Conti',
            company: 'Salem Five',
            mail: 'dconti@leaderbank.com',
            phone: '(781) 474-5068',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Sammy Iliopoulos',
            company: 'Guaranteed Rate',
            mail: 'sammy@guaranteedrate.com',
            phone: '(978) 815-2445',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Keith Hapenney',
            company: 'Leader Bank, N.A.',
            mail: 'keithh@leaderbank.com',
            phone: '(781) 474-5082',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        },
        {
            name: 'Kevin Buckley',
            company: 'Leader Bank',
            mail: 'kbuckley@leaderbank.com',
            phone: '(781) 641-8682',
            facebook: 'https://www.facebook.com/',
            x: '-',
            linkedin: '-'
        }

    ]

    inspectorList = [{
        name: 'Mike Walsh',
        company: 'Walsh Inspections',
        mail: 'info@walshhi.com',
        phone: '(339) 298-1124',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Bryan Wilcox',
        company: 'Safeguard Home Inspection',
        mail: 'safeguardhome@gmail.com',
        phone: '(978) 902-3374',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Alex Steinberg',
        company: 'JBS Home Inspections, Inc',
        mail: '-',
        phone: '(617) 924-1028',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Strout Inspections',
        company: 'Strout Inspections',
        mail: 'travis@stroutinspection.com',
        phone: '(978) 833-1010',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Pillar To Post Home Inspectors',
        company: 'Pillar To Post Home Inspectors',
        mail: '-',
        phone: '(508) 699-0934',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Kevin Buckley',
        company: 'Leader Bank',
        mail: 'office@premierhouseinspection.com',
        phone: '(603) 767-1241',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Tod Whiting',
        company: 'Metro Boston Property Inspections',
        mail: 'office@metrobostonpropertyinspections.com',
        phone: '(781) 828-1972',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Matthew Deveaux',
        company: 'Matt Deveaux',
        mail: 'matt.deveaux@pillartopost.com',
        phone: '(617) 710-5664',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Sean Waldron',
        company: 'Autumn Stone Home Inspections',
        mail: 'autumnstoneinspections@gmail.com',
        phone: '(617) 331-6663',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    }]

    attorneyList = [{
        name: 'Corey J. Pelletier',
        company: 'Kriss Law Atlantic',
        mail: 'corey@krisslawatlantic.com',
        phone: '(617) 895-6642',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Robert Peterson,Sr.. Esq.',
        company: 'The Law Office of Robert G. Peterson',
        mail: 'rob@rgpetersonlaw.com',
        phone: '(978) 657-6886',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Sotiri Sougaris',
        company: 'Sougaris Law',
        mail: 'sougarislaw@gmail.com',
        phone: '(617) 323-0499',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Stephen D. Silveri',
        company: 'Silveri + Wilson',
        mail: 'stephen@silveriwilson.com',
        phone: '(978) 767-8540',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Mitchell E. Weisman',
        company: 'Kajko, Weisman & Colasanti, LLP',
        mail: 'mweisman@massfirm.com',
        phone: '(781) 860-9500',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Stephanie Caponigro',
        company: 'Caponigro Law, LLC',
        mail: 'stephanie@caponigrolaw.com',
        phone: '(617) 227-0709',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Kathryn Collins',
        company: 'Hornung & Scimone P.C.',
        mail: 'kathryn@hornungscimone.com',
        phone: '(508) 651-1090',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Craig Reynolds',
        company: 'Reynolds Law Offices',
        mail: 'craig@reynoldslaw.com',
        phone: '(978) 368-1161',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Heidi Benson',
        company: 'Law Office of Heidi P. Benson, LLC',
        mail: 'heidi@heidibenson.com',
        phone: '(781) 471-4353',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    }]

    titleList = [{
        name: 'Quicksilva Title & Real Estate Law',
        company: 'Quicksilva Title & Real Estate Law',
        mail: 'info@quicksilvatitle.com',
        phone: '(617) 666-9977',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Kristie Gatherum',
        company: 'Calenda & Iacoi',
        mail: 'kristie@calenda-law.com',
        phone: '(781) 273-3332',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Silva Law - Quick Silva Title, LLC',
        company: 'Silva Law - Quick Silva Title, LLC',
        mail: '-',
        phone: '(617) 666-9977',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'John Rogaris',
        company: 'Rogaris Law Office',
        mail: 'jrogaris@jpr-law.com',
        phone: '(781) 893-0801',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Richard Gilmore',
        company: 'Gilmore & Gilmore',
        mail: 'rick@gilmoregilmore.com',
        phone: '(617) 543-9530',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'David M. Trovato Esq.',
        company: 'David M. Trovato Esq.',
        mail: 'davidmtrovato@gmail.com',
        phone: '(978) 688-9091',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Joseph Keyes',
        company: 'Keyes Law Office',
        mail: 'joe@klopc.com',
        phone: '(978) 207-3101',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Michele Amin',
        company: 'CMR Closing Services',
        mail: 'Michele@attorneyrichards.com',
        phone: '(781) 953-1668',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Karen Ryan',
        company: 'HOME KEY TITLE & CLOSING, INC.',
        mail: 'kryan@homekeytitle.com',
        phone: '(508) 475-5502',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    }]

    escrowList = [{
        name: 'Liberty Law and Title',
        company: 'Liberty Law and Title',
        mail: 'info@libertylawma.com',
        phone: '(978) 462-2944',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Sunset Settlement Co LLC',
        company: 'Sunset Settlement Co LLC',
        mail: 'chris@foylawoffice.com',
        phone: '-',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Summit Title',
        company: 'Summit Title',
        mail: '-',
        phone: '(603) 644-4747',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Sweeney Title Services, LLC',
        company: 'Sweeney Title Services, LLC',
        mail: '-',
        phone: '(603) 883-0711',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Cohen Closing & Title, LLC',
        company: 'Cohen Closing & Title, LLC',
        mail: '-',
        phone: '(603) 786-7222',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Two Lights Settlement Services, L.L.C.',
        company: 'Two Lights Settlement Services, L.L.C.',
        mail: 'jessica@tlsettlement.com',
        phone: '(207) 761-7277',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Cumberland Title Services, LLC',
        company: 'Cumberland Title Services, LLC',
        mail: 'closings@cumberlandtitle.com',
        phone: '(207) 899-4900',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Keri Marshall',
        company: 'Marshall Law PLLC',
        mail: '-',
        phone: '(603) 642-5311',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    },
    {
        name: 'Title365 Company',
        company: 'Title365 Company',
        mail: 'Glenn.Hettish@Title365.com',
        phone: '(877) 775-3360',
        facebook: 'https://www.facebook.com/wix',
        x: 'https://www.twitter.com/wix',
        linkedin: 'https://www.linkedin.com/company/wix-com'
    }]

    currentFilter: string = 'mortgage';
    categories = [
        { label: 'MORTGAGE', value: 'mortgage', description: `Choosing the right lender is crucial for long-term financing.&nbsp;They provide loans and valuable guidance to help you make informed decisions.&nbsp;We survey all applicants, regardless of loan status, for the lenders listed below.` },
        { label: 'INSPECTION', value: 'inspection', description: `Acquire comprehensive knowledge about the home.&nbsp;An inspector provides an accurate assessment of the property's condition, empowering you to negotiate and finalize the deal with confidence.` },
        { label: 'ATTORNEY', value: 'attorney', description: `Ensure a seamless and punctual completion of your transaction.&nbsp;A real estate attorney guarantees all necessary arrangements are in place prior to the transfer of ownership.&nbsp;In select states, they also oversee the finalization of home purchases.` },
        { label: 'TITLE', value: 'title', description: `Avoid title complications when purchasing a home.&nbsp;A title company conducts thorough title searches, verifies legal status, and offers title insurance to safeguard against potential future losses.` },
        { label: 'ESCROW', value: 'escrow', description: `Ensure a seamless and timely closure of your home purchase.&nbsp;An escrow company oversees the exchange of funds and documents—including loans, property taxes, titles, and HUD-1 settlements—to finalize the deal within the designated timeframe.` },
    ];

    filteredItems = [...this.mortgageList, ...this.inspectorList, ...this.attorneyList, ...this.titleList, ...this.escrowList];

    ngAfterViewInit() {
        setTimeout(() => {
            this.setCardHeight();
        });
    }

    setCardHeight() {
        const maxHeight = Math.max(...this.cards.map(c => c.nativeElement.offsetHeight));
        this.cards.forEach(c => c.nativeElement.style.height = `${maxHeight}px`);
    }

    getDescription(): string {
        const category = this.categories.find(c => c.value === this.currentFilter);
        return category?.description ?? '';
    }

    applyFilter(filter: string) {
        this.currentFilter = filter;

        const appendType = (list: any[], type: string) =>
            list.map(item => ({ ...item, type }));


        switch (filter) {
            case 'mortgage':
                this.filteredItems = appendType(this.mortgageList, 'mortgage');
                break;
            case 'inspection':
                this.filteredItems = appendType(this.inspectorList, 'inspection');
                break;
            case 'attorney':
                this.filteredItems = appendType(this.attorneyList, 'attorney');
                break;
            case 'title':
                this.filteredItems = appendType(this.titleList, 'title');
                break;
            case 'escrow':
                this.filteredItems = appendType(this.escrowList, 'escrow');
                break;
            default:
                this.filteredItems = [];
                break;

        }

        setTimeout(() => this.setCardHeight(), 0);
    }

}
