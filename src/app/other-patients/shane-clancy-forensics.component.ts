import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

interface TimelineStage {
  readonly step: string;
  readonly timing: string;
  readonly title: string;
  readonly summary: string;
}

interface GenotypeEntry {
  readonly gene: string;
  readonly genotype: string;
  readonly role: string;
  readonly interpretation: string;
}

interface ToxicologyRow {
  readonly source: string;
  readonly cite: string;
  readonly ngPerMl: string;
  readonly ugPerMl: string;
  readonly note: string;
  readonly highlight?: boolean;
}

interface CitationItem {
  readonly numeral: string;
  readonly text: string;
}

@Component({
  selector: 'app-shane-clancy-forensics',
  imports: [RouterLink, MatIconModule, PdfViewerComponent],
  templateUrl: './shane-clancy-forensics.component.html',
  styleUrls: ['./shane-clancy-forensics.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShaneClancyForensicsComponent {
  readonly pdfSrc = '/assets/aistudio/shane_clancy_DNA_ANALYSIS_c47e231b.pdf';

  readonly currentPage = signal<number>(1);
  readonly totalPages = signal<number>(3);
  readonly zoom = signal<number>(1);
  readonly pdfLoading = signal<boolean>(true);
  readonly pdfError = signal<boolean>(false);

  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));

  readonly timelineStages: readonly TimelineStage[] = [
    {
      step: '01',
      timing: 'Day 1 · Initial Prescription',
      title: 'Citalopram 20 mg/day (Double Standard Starting Dose)',
      summary:
        'Subject 20 (aged 22), a working student grieving an amicable split with his girlfriend and experiencing weight loss, was prescribed citalopram 20 mg/day concurrently with penicillin. Known as a popular young man who refused alcohol and served as a trusted designated driver.'
    },
    {
      step: '02',
      timing: 'Day 5 · Overdose Event',
      title: '574 mg Citalopram Overdose (23 Tablets)',
      summary:
        'While speaking with his departing girlfriend on the phone, he overdosed on the remaining 23 tablets (24.95 mg each, totaling 574 mg of citalopram), along with 2 g of paracetamol and some penicillin. He slept off the overdose and reported it to his doctor two days later.'
    },
    {
      step: '03',
      timing: 'Day 7 · Dose Restart & Violent Akathisia',
      title: 'Restarted at 10 mg/day — Severe Neuropsychiatric Deterioration',
      summary:
        'After his doctor restarted citalopram at 10 mg/day, Shane became violently akathisic—unable to stay in one place, moving constantly between friends’ homes, and unable to sit through a conversation. His mother described communicating with him as “like talking to a brick wall.” Friends observed immediate post-dose agitation, emotionality, irrationality, and aggression, and his brother saw him smash a mobile phone with little or no provocation.'
    },
    {
      step: '04',
      timing: 'Nine Days Later · Fatal Crisis',
      title: 'Sober Behavioral Collapse, Fatal Attack & Self-Inflicted Death',
      summary:
        'At a pub where his former girlfriend’s new boyfriend was present by coincidence, Shane was initially quiet before his growing talkativeness alarmed friends about his potential for violence. Completely sober, he drove friends home erratically, hitting the gutter, then bought knives, returned to the home, fatally attacked the new boyfriend, and injured two others. He sent a text message—“I’ve done something stupid. I am going to die”—before stabbing himself 19 times, including fatally through the heart.'
    }
  ];

  readonly genotypes: readonly GenotypeEntry[] = [
    {
      gene: 'CYP2D6',
      genotype: '*1/*2',
      role: 'Primary substrate & dose-dependent inhibitor pathway for citalopram',
      interpretation:
        'Baseline metabolizer genotype carrying one *2 variant of uncertain significance (possibly substrate-specific). Crucially, brain cortical CYP2D6 remains low until roughly age 20–24 before rising through age 80.'
    },
    {
      gene: 'CYP2C19',
      genotype: '*1/*1',
      role: 'Major hepatic metabolizer & inhibitor target of citalopram',
      interpretation:
        'Normal wild-type genotype; however, citalopram inhibits CYP2C19 in a dose-dependent manner, meaning high and rising drug levels can impair its own clearance.'
    },
    {
      gene: 'CYP2C9',
      genotype: '*1/*1',
      role: 'Cytochrome P450 hepatic enzyme panel',
      interpretation:
        'Normal wild-type genotype. Neither concurrent paracetamol nor penicillin would be expected to interfere with citalopram metabolism.'
    }
  ];

  readonly toxicologyRows: readonly ToxicologyRow[] = [
    {
      source: 'Therapeutic reference range (Baumann et al.)',
      cite: 'i, vi',
      ngPerMl: '30–130 ng/mL',
      ugPerMl: '0.03–0.13 µg/mL',
      note: 'AGNP-TDM expert consensus therapeutic range'
    },
    {
      source: 'Therapeutic reference range (Winek et al.)',
      cite: 'vii',
      ngPerMl: '81–160 ng/mL*',
      ugPerMl: '0.081–0.16 µg/mL',
      note: 'Forensic blood-level reference (*source table prints 0.000081–0.00016)'
    },
    {
      source: 'Subject 20 haemolysed post-mortem blood',
      cite: 'iii, iv',
      ngPerMl: '3,100 ng/mL',
      ugPerMl: '3.10 µg/mL',
      note: '~30× therapeutic range (unidentified post-mortem interval & source)',
      highlight: true
    }
  ];

  readonly citations: readonly CitationItem[] = [
    {
      numeral: 'i',
      text: 'Baumann P, Hiemke C, Ulrich S, Gaertner I, Rao ML, Eckermann G, Gerlach M, Kuss HJ, Laux G, Müller-Oerlinghausen B, Riederer P, Zernig G. Therapeutic monitoring of psychotropic drugs: an outline of the AGNP-TDM expert group consensus guideline. Ther Drug Monit. 2004 Apr;26(2):167–70. PubMed PMID: 15228159.'
    },
    {
      numeral: 'ii',
      text: 'Mann A, Miksys SL, Gaedigk A, Kish SJ, Mash DC, Tyndale RF. The neuroprotective enzyme CYP2D6 increases in the brain with age and is lower in Parkinson’s disease patients. Neurobiol Aging. 2012 Sep;33(9):2160–71. doi:10.1016/j.neurobiolaging.2011.08.014. PubMed PMID: 21958961.'
    },
    {
      numeral: 'iii',
      text: 'Ferner RE. Post-mortem clinical pharmacology. British Journal of Clinical Pharmacology. 2008;66(4):430–443.'
    },
    {
      numeral: 'iv',
      text: 'Ferner RE. Forensic Pharmacology: Medicines, Mayhem, and Malpractice. Oxford Medical Publications, 1996.'
    },
    {
      numeral: 'v',
      text: 'David Flockart (Indiana University), personal communication.'
    },
    {
      numeral: 'vi',
      text: 'Baumann P et al. The AGNP-TDM Expert Group consensus guidelines: Therapeutic drug monitoring in psychiatry. Pharmacopsychiatry. 2004;37:243–265.'
    },
    {
      numeral: 'vii',
      text: 'Winek CL, Wahba WW, Winek CL Jr, Balzer TW. Drug and chemical blood-level data. Forensic Sci Int. 2001 Nov 1;122(2-3):107–23. PubMed PMID: 11672964.'
    },
    {
      numeral: 'viii',
      text: 'Greenland H. The Bulletin, October 3, 2003.'
    },
    {
      numeral: 'ix',
      text: 'The Bulletin, October 3, 2003.'
    }
  ];

  onPdfLoaded(pdf: { numPages: number }): void {
    this.totalPages.set(pdf.numPages || 3);
    this.pdfLoading.set(false);
    this.pdfError.set(false);
  }

  onPdfError(): void {
    this.pdfLoading.set(false);
    this.pdfError.set(true);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((p) => p - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((p) => p + 1);
    }
  }

  zoomOut(): void {
    this.zoom.update((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))));
  }

  zoomIn(): void {
    this.zoom.update((z) => Math.min(1.75, Number((z + 0.15).toFixed(2))));
  }

  resetZoom(): void {
    this.zoom.set(1);
  }
}
