import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

export type TimelineCategory = 'all' | 'regulatory' | 'care' | 'trial' | 'tragedies';

interface TextSegment {
  readonly text: string;
  readonly strong?: boolean;
  readonly route?: string;
}

interface TimelineExhibit {
  readonly quote: string;
  readonly crossRefLabel: string;
  readonly crossRefRoute: string;
}

interface TimelineEvent {
  readonly id: string;
  readonly dateLabel: string;
  readonly category: Exclude<TimelineCategory, 'all'>;
  readonly categoryLabel: string;
  readonly segments: readonly TextSegment[];
  readonly contextNote?: string;
  readonly citations?: string;
  readonly exhibit?: TimelineExhibit;
  readonly alert?: boolean;
}

interface TimelineEra {
  readonly id: string;
  readonly index: string;
  readonly span: string;
  readonly title: string;
  readonly events: readonly TimelineEvent[];
}

interface FilterOption {
  readonly id: TimelineCategory;
  readonly label: string;
}

const TIMELINE_ERAS: readonly TimelineEra[] = [
  {
    id: 'era-fda',
    index: '01',
    span: '1991–2004',
    title: 'Federal SSRI Hearings & Black-Box Warnings',
    events: [
      {
        id: '1991-09-20',
        dateLabel: 'September 20, 1991',
        category: 'regulatory',
        categoryLabel: 'FDA & Regulatory',
        segments: [
          { text: 'FDA Psychopharmacologic Drug Advisory Committee (PDAC) holds a ' },
          { text: 'public hearing', route: '/fda-hearing-videos' },
          { text: ' on reports of suicidality associated with fluoxetine (Prozac).' }
        ],
        contextNote: 'Early federal recognition that SSRIs can provoke suicidality and behavioral toxicity.'
      },
      {
        id: '2004-02-02',
        dateLabel: 'February 2, 2004',
        category: 'regulatory',
        categoryLabel: 'FDA & Regulatory',
        segments: [
          { text: 'FDA joint meeting of PDAC and the Pediatric Subcommittee on ' },
          { text: '“Suicidality in Pediatric Patients Being Treated With Antidepressant Medications”', route: '/fda-hearing-transcript' },
          { text: '.' }
        ]
      },
      {
        id: '2004-09-13',
        dateLabel: 'September 13, 2004',
        category: 'regulatory',
        categoryLabel: 'FDA & Regulatory',
        segments: [
          { text: 'FDA convenes another joint PDAC/Advisory Committee meeting to review antidepressant-linked suicidality risk data.' }
        ],
        contextNote: 'Ongoing federal concern that SSRIs can destabilize mood and behavior.'
      },
      {
        id: '2004-10-15',
        dateLabel: 'October 15, 2004',
        category: 'regulatory',
        categoryLabel: 'FDA & Regulatory',
        segments: [
          { text: 'FDA issues ' },
          { text: 'black-box warnings', strong: true },
          { text: ' for increased risk of suicidal thinking and behavior in children and adolescents treated with antidepressant medications (including Prozac).' }
        ],
        contextNote: 'FDA codifies suicidality risk; later ignored in trial narratives.'
      }
    ]
  },
  {
    id: 'era-care',
    index: '02',
    span: '2004–2009',
    title: 'Treatment, Relocation & Cross-State Care Records',
    events: [
      {
        id: '2004-10-20',
        dateLabel: 'October 20, 2004',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Dr. Carolyn Jacobs', route: '/carolyn-jacobs' },
          { text: ' first begins treating Benjamin Bathen in San Diego; she reportedly tells him: ' },
          { text: '“I have a moral and ethical obligation to make sure you are taking this medication.”', strong: true }
        ],
        contextNote: 'Early framing: medication compliance emphasized; SSRI risks downplayed.',
        citations: 'Consent / avoid harm: 16 CCR § 1397.60 · APA § 3.10 · BPC § 2936'
      },
      {
        id: '2005-07-18',
        dateLabel: 'July 18, 2005',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Bathen begins work at Disney Online in Burbank, California.' }
        ],
        contextNote: 'Employment establishes California residence during early therapy years.',
        exhibit: {
          quote:
            'Disney Online HR Verification (VeriSafeJobs): “Hire Date: 07/18/2005 … City/State/Zip: Burbank, CA 91504 … Separation Date: 03/01/2008.” — Confirms California employment and the March 2008 separation aligning with relocation.',
          crossRefLabel: 'False Testimony (page–line cites)',
          crossRefRoute: '/false-testimony'
        }
      },
      {
        id: '2008-03-01',
        dateLabel: 'March 1, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Bathen relocates to Boston, Massachusetts (supporting records from employers and housing show he was leaving the state).' }
        ],
        contextNote: 'Transition to out-of-state residency; interstate-practice and licensure issues begin.'
      },
      {
        id: '2008-03-10',
        dateLabel: 'March 10, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Bathen starts work at Harmonix Music Systems in Boston, Massachusetts.' }
        ],
        contextNote: 'Confirms full-time residence and employment in Massachusetts.',
        exhibit: {
          quote:
            'Harmonix HR Letter: “Employment Dates: 03/10/2008 – 12/10/2009 … Job Title: Senior Artist … 40 Broad Street, 7th Floor, Boston, MA 02109.” — Establishes residence and employment in Massachusetts beginning March 10, 2008.',
          crossRefLabel: 'False Testimony (page–line cites)',
          crossRefRoute: '/false-testimony'
        }
      },
      {
        id: '2008-04-25',
        dateLabel: 'April 25, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Email from Bathen to Jacobs with subject: ' },
          { text: '“In computer science at UMASS Boston!! living in Massachusetts.”', strong: true }
        ],
        contextNote: 'Confirms Jacobs knew of Massachusetts relocation; care continued.'
      },
      {
        id: '2008-04-26',
        dateLabel: 'April 26, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Dr. Jacobs emails Bathen regarding appointments, using her California contact information while he is living in Massachusetts.' }
        ],
        contextNote: 'Evidence of ongoing cross-state services.',
        citations: 'Unprofessional conduct: BPC § 2960 · Competence: APA § 2.01 · Telehealth: 16 CCR § 1399.110',
        exhibit: {
          quote:
            '“Let’s set an appointment — I can do a phone session.” — Email from Dr. Jacobs acknowledging continued treatment while the patient is living in Massachusetts (April 26, 2008).',
          crossRefLabel: 'False Testimony (page–line cites)',
          crossRefRoute: '/false-testimony'
        }
      },
      {
        id: '2008-04-28',
        dateLabel: 'April 28, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Calendar entry and email reference a May 13 “(phone)” appointment with Dr. Jacobs.' }
        ],
        contextNote: 'Explicit scheduled phone appointment despite out-of-state residency.'
      },
      {
        id: '2008-05-13',
        dateLabel: 'May 13, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Cross-state phone therapy session between Dr. Jacobs (California) and Bathen (Massachusetts).' }
        ],
        contextNote: 'First post-relocation phone session; licensure and documentation duties implicated.',
        citations: 'BPC § 2960(p) · BPC § 2919 · APA § 6.01',
        exhibit: {
          quote:
            '“(phone) — May 13” — Calendar/email notation confirming a scheduled phone therapy session while Bathen resided in Massachusetts (May 13, 2008).',
          crossRefLabel: 'False Testimony',
          crossRefRoute: '/false-testimony'
        }
      },
      {
        id: '2008-06-27',
        dateLabel: 'June 27, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Email from Bathen to Jacobs requesting a “phone consultation.”' }
        ],
        contextNote: '“Phone consultation” language reflects a continuing provider–patient relationship.'
      },
      {
        id: '2008-07-01',
        dateLabel: 'July 1, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Jacobs offers July 1–10 as possible appointment times for another phone session while Bathen remains an active patient in Massachusetts.' }
        ],
        contextNote: 'Offered multiple dates for another phone session; care pattern continues.',
        citations: 'BPC § 2960(n) · PC § 118 · APA § 5.01'
      },
      {
        id: '2008-07-10',
        dateLabel: 'July 10, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Scheduled phone session occurs during the July 1–10 window while Bathen is an out-of-state patient.' }
        ],
        contextNote: 'Continued psychotherapy services while out-of-state.',
        citations: 'Records: BPC § 2919 · APA § 6.01 · Termination: APA § 10.10',
        exhibit: {
          quote:
            '“July 1–10 works for me for a phone session.” — Email series from Dr. Jacobs offering dates for another phone therapy session; follow-up confirms July 10 (July 2008).',
          crossRefLabel: 'False Testimony',
          crossRefRoute: '/false-testimony'
        }
      },
      {
        id: '2008-09-01',
        dateLabel: 'September 1, 2008',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Fall 2008: ' },
          { text: '“We can continue to try to make this arrangement work.”', strong: true },
          { text: ' Ongoing emails and a ~40-minute September 24 phone session confirm continuing cross-state care.' }
        ],
        exhibit: {
          quote: 'Sprint bill close-up shows ~40-minute call on Sept 24, 2008 (not a full hour).',
          crossRefLabel: 'False Testimony',
          crossRefRoute: '/false-testimony'
        }
      },
      {
        id: '2008-2009-records',
        dateLabel: '2008–2009',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Phone records corroborate multiple carriers and sessions (Sprint, AT&T) associated with Dr. Jacobs; entries include “(phone)” notes and calendar confirmations.' }
        ]
      },
      {
        id: '2008-2009-cvpd',
        dateLabel: '2008–2009',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'CVPD (Petray) investigation notes document Jacobs’s statements regarding termination and fear alongside email evidence of continued contact.' }
        ]
      }
    ]
  },
  {
    id: 'era-trial',
    index: '03',
    span: '2017–2018',
    title: 'Voicemails, Pharmacy Records & Criminal Trial',
    events: [
      {
        id: '2017-06-04',
        dateLabel: 'June 4, 2017',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'First charged voicemail (Count 1) recorded and later used at trial.' }
        ]
      },
      {
        id: '2017-07-03',
        dateLabel: 'July 3, 2017',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'Second charged voicemail (Count 2).' }
        ]
      },
      {
        id: '2017-07-05',
        dateLabel: 'July 5, 2017',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'Third charged voicemail (Count 3).' }
        ]
      },
      {
        id: '2017-pretrial',
        dateLabel: '2017',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'District Attorney filings and motions in limine; protective orders and court minutes reflect the progression to trial.' }
        ]
      },
      {
        id: '2018-01-28',
        dateLabel: 'January 28, 2018',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'CVS Pharmacy (Virginia) dispenses escitalopram 10 mg to Bathen.' }
        ]
      },
      {
        id: '2018-03-17',
        dateLabel: 'March 17, 2018',
        category: 'care',
        categoryLabel: 'Care & Interstate Records',
        segments: [
          { text: 'Second CVS Pharmacy fill of escitalopram 10 mg.' }
        ]
      },
      {
        id: '2018-06-06',
        dateLabel: 'June 6–19, 2018',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'Court minutes and trial verdict; restitution discussion; Dr. Jacobs’s victim impact claims.' }
        ]
      },
      {
        id: '2018-06-11',
        dateLabel: 'June 11, 2018',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'Jury verdict returned; subsequent probation report (July 19, 2018) states Dr. Jacobs “had not heard from him since he moved to Massachusetts,” directly contradicted by 2008 records documented in ' },
          { text: 'False Testimony', route: '/false-testimony' },
          { text: '.' }
        ]
      },
      {
        id: '2018-06-conviction',
        dateLabel: 'June 2018',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'Bathen is convicted in California of three counts of ' },
          { text: 'Penal Code § 422', route: '/law' },
          { text: ' criminal threats — conviction rests largely on the voicemail content and Dr. Jacobs’s testimony.' }
        ]
      }
    ]
  },
  {
    id: 'era-post',
    index: '04',
    span: '2020–2024',
    title: 'Post-Conviction Relief, Regulatory Refusal & Related Tragedies',
    events: [
      {
        id: '2020-10-20',
        dateLabel: 'October 20, 2020',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'Federal ' },
          { text: 'habeas petition', route: '/state-habeas-petition' },
          { text: ' filed (S.D. Cal.), raising claims of ineffective assistance of counsel, medication-induced behavioral toxicity, and exclusion of prescription evidence.' }
        ]
      },
      {
        id: '2021-10-05',
        dateLabel: 'October 5, 2021',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'U.S. District Judge denies the ' },
          { text: 'habeas petition', route: '/state-habeas-petition' },
          { text: '; rules counsel performance was not constitutionally deficient despite medical, prescription, and forensic context not being constitutionally presented.' }
        ]
      },
      {
        id: '2023-01-24',
        dateLabel: 'January 24, 2023',
        category: 'tragedies',
        categoryLabel: 'Related SSRI Tragedies',
        segments: [
          { text: 'Duxbury, MA: ' },
          { text: 'Lindsay Clancy', route: '/patients/lindsay-clancy' },
          { text: ' allegedly murders her children and attempts suicide; recent psychiatric medications include an SSRI.' }
        ]
      },
      {
        id: '2023-08-04',
        dateLabel: 'August 4, 2023',
        category: 'trial',
        categoryLabel: 'Trial & Post-Conviction',
        segments: [
          { text: 'Web poll to San Diego County prosecutors', route: '/web-poll' },
          { text: ': multiple “No” responses to whether Bathen was guilty of three counts of ' },
          { text: 'PC 422', route: '/law' },
          { text: '.' }
        ]
      },
      {
        id: '2024-01-22',
        dateLabel: 'January 22, 2024',
        category: 'regulatory',
        categoryLabel: 'FDA & Regulatory',
        segments: [
          { text: 'California Attorney General’s Office', route: '/rob-bonta' },
          { text: ' declines action.' }
        ],
        alert: true
      },
      {
        id: '2024-08-01',
        dateLabel: 'August 1, 2024',
        category: 'tragedies',
        categoryLabel: 'Related SSRI Tragedies',
        segments: [
          { text: 'Twelve-year-old ' },
          { text: 'London Gadd', route: '/london-gadd' },
          { text: ' dies by suicide in Michigan three weeks after being prescribed fluoxetine (Prozac).' }
        ]
      },
      {
        id: '2024-12-14',
        dateLabel: 'December 14, 2024',
        category: 'tragedies',
        categoryLabel: 'Related SSRI Tragedies',
        segments: [
          { text: 'Vinh Nguyen allegedly murders his wife Betty Pham and their children in Milpitas, CA — occurring ' },
          { text: '~11 months and 22 days after the California Attorney General’s Office declined action', strong: true },
          { text: '; authorities report SSRI use.' }
        ],
        contextNote: 'Highlights regulatory failure to investigate SSRI-linked behavioral risks.',
        alert: true
      },
      {
        id: '2024-12-17',
        dateLabel: 'December 17, 2024',
        category: 'tragedies',
        categoryLabel: 'Related SSRI Tragedies',
        segments: [
          { text: 'Discovery of Nguyen, Pham, and their children in their Milpitas home — underscoring the human cost of insufficient SSRI scrutiny.' }
        ]
      }
    ]
  }
];

@Component({
  selector: 'app-timeline',
  imports: [RouterLink, MatIconModule],
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TimelineComponent {
  readonly activeFilter = signal<TimelineCategory>('all');

  readonly filters: readonly FilterOption[] = [
    { id: 'all', label: 'All Events' },
    { id: 'regulatory', label: 'FDA & Regulatory' },
    { id: 'care', label: 'Care & Interstate Records' },
    { id: 'trial', label: 'Trial & Post-Conviction' },
    { id: 'tragedies', label: 'Related SSRI Tragedies' }
  ];

  readonly allEvents = TIMELINE_ERAS.flatMap((era) => era.events);

  readonly filteredEras = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'all') {
      return TIMELINE_ERAS;
    }
    return TIMELINE_ERAS
      .map((era) => ({
        ...era,
        events: era.events.filter((ev) => ev.category === filter)
      }))
      .filter((era) => era.events.length > 0);
  });

  readonly visibleEventCount = computed(() =>
    this.filteredEras().reduce((total, era) => total + era.events.length, 0)
  );

  countFor(category: TimelineCategory): number {
    if (category === 'all') {
      return this.allEvents.length;
    }
    return this.allEvents.filter((ev) => ev.category === category).length;
  }

  setFilter(category: TimelineCategory): void {
    this.activeFilter.set(category);
  }
}
