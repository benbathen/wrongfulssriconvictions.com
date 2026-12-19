import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PdfViewerComponent } from 'ng2-pdf-viewer';
import { ShaneClancyForensicsComponent } from './shane-clancy-forensics.component';

export interface PatientCaseMeta {
  id: string;
  slug: string;
  name: string;
  medication: string;
  context: string;
}

const PATIENT_CASES: PatientCaseMeta[] = [
  {
    id: 'joubran',
    slug: 'elias-joubran',
    name: 'Elias Joubran',
    medication: 'Lexapro (generic escitalopram)',
    context: 'Jacksonville, Alabama · December 2015'
  },
  {
    id: 'clancy',
    slug: 'shane-clancy',
    name: 'Shane Clancy',
    medication: 'Celexa / Cipramil (citalopram)',
    context: 'Bray, Ireland · August 2009'
  },
  {
    id: 'wenke',
    slug: 'laura-wenke',
    name: 'Laura Wenke',
    medication: 'Psychiatric medication regimen',
    context: 'California · September 2011'
  },
  {
    id: 'carmichael',
    slug: 'david-carmichael',
    name: 'David Carmichael',
    medication: 'Paxil (paroxetine)',
    context: 'Ontario, Canada · July 2004'
  },
  {
    id: 'pittman',
    slug: 'christopher-pittman',
    name: 'Christopher Pittman',
    medication: 'Paxil (paroxetine) → Zoloft (sertraline)',
    context: 'Chester County, South Carolina · November 2001'
  },
  {
    id: 'danysh',
    slug: 'kurt-danysh',
    name: 'Kurt Danysh',
    medication: 'Prozac (fluoxetine)',
    context: 'Sworn Declaration · Federal Court Filing'
  },
  {
    id: 'demeniuk',
    slug: 'leslie-demeniuk',
    name: 'Leslie Demeniuk',
    medication: 'Zoloft (sertraline) → Paxil (paroxetine)',
    context: 'Ponte Vedra Beach, Florida · March 2001'
  },
  {
    id: 'richardson',
    slug: 'kevin-richardson',
    name: 'Kevin Richardson',
    medication: 'Prozac (fluoxetine)',
    context: 'FDA Hearing Transcript Excerpt & Case Summary'
  },
  {
    id: 'ramos',
    slug: 'jonathan-ramos',
    name: 'Jonathan Ramos',
    medication: 'SSRI Antidepressant',
    context: 'California · Post-Conviction Petition'
  },
  {
    id: 'crespi',
    slug: 'david-crespi',
    name: 'David Crespi',
    medication: 'Prozac (fluoxetine) & Sleep Medications',
    context: 'North Carolina · January 2006'
  },
  {
    id: 'lanza',
    slug: 'adam-lanza',
    name: 'Adam Lanza',
    medication: 'Celexa (citalopram) / Lexapro (reported)',
    context: 'Newtown, Connecticut · December 2012'
  },
  {
    id: 'lindsay',
    slug: 'lindsay-clancy',
    name: 'Lindsay Clancy',
    medication: 'Prozac, Zoloft & Polypharmacy Regimen',
    context: 'Duxbury, Massachusetts · January 2023'
  },
  {
    id: 'yates',
    slug: 'andrea-yates',
    name: 'Andrea Yates',
    medication: 'Effexor (venlafaxine) & Prozac (fluoxetine)',
    context: 'Houston, Texas · June 2001'
  },
  {
    id: 'jacobs',
    slug: 'carolyn-jacobs',
    name: 'Carolyn Jacobs',
    medication: 'SSRI Antidepressant',
    context: 'Adverse Neuropsychiatric Reaction Case Summary'
  },
  {
    id: 'holmes',
    slug: 'james-holmes',
    name: 'James Holmes',
    medication: 'Zoloft (sertraline) & Klonopin (clonazepam)',
    context: 'Aurora, Colorado · July 2012'
  },
  {
    id: 'hoffman',
    slug: 'jason-hoffman',
    name: 'Jason Hoffman',
    medication: 'Celexa (citalopram) & Effexor (venlafaxine)',
    context: 'El Cajon, California · March 2001'
  }
];

@Component({
  selector: 'app-other-patients',
  imports: [MatTooltipModule, MatIconModule, PdfViewerComponent, RouterLink, ShaneClancyForensicsComponent],
  templateUrl: './other-patients.component.html',
  styleUrls: ['./other-patients.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeLightbox()'
  }
})
export class OtherPatientsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly cases = PATIENT_CASES;
  readonly activePatientId = signal<string>('joubran');
  readonly directoryOpen = signal<boolean>(false);
  readonly lightboxSrc = signal<string | null>(null);
  readonly lightboxCaption = signal<string>('');

  readonly activeIndex = computed(() => {
    const idx = this.cases.findIndex((c) => c.id === this.activePatientId());
    return idx >= 0 ? idx : 0;
  });

  readonly activeCase = computed(() => this.cases[this.activeIndex()]);

  readonly prevCase = computed(() => {
    const idx = this.activeIndex();
    return idx > 0 ? this.cases[idx - 1] : this.cases[this.cases.length - 1];
  });

  readonly nextCase = computed(() => {
    const idx = this.activeIndex();
    return idx < this.cases.length - 1 ? this.cases[idx + 1] : this.cases[0];
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = (params.get('slug') || '').toLowerCase();
      if (!slug) {
        return;
      }
      const match = this.cases.find((c) => c.slug === slug || c.id === slug);
      if (match) {
        this.activePatientId.set(match.id);
        this.directoryOpen.set(false);
        this.closeLightbox();
      }
    });

    this.route.fragment.subscribe((fragment) => {
      const normalized = (fragment || '').toLowerCase();
      if (!normalized) {
        return;
      }
      const match = this.cases.find((c) => c.id === normalized || c.slug === normalized);
      if (match) {
        this.activePatientId.set(match.id);
        this.directoryOpen.set(false);
        this.closeLightbox();
        this.router.navigate(['/patients', match.slug], { replaceUrl: true });
      }
    });
  }

  selectCase(idOrSlug: string): void {
    const normalized = (idOrSlug || '').toLowerCase();
    const match = this.cases.find((c) => c.id === normalized || c.slug === normalized);
    if (!match) {
      return;
    }
    this.activePatientId.set(match.id);
    this.directoryOpen.set(false);
    this.closeLightbox();
    this.router.navigate(['/patients', match.slug]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  toggleDirectory(): void {
    this.directoryOpen.update((v) => !v);
  }

  openLightbox(src: string, caption: string): void {
    this.lightboxSrc.set(src);
    this.lightboxCaption.set(caption);
  }

  closeLightbox(): void {
    this.lightboxSrc.set(null);
    this.lightboxCaption.set('');
  }

  scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
