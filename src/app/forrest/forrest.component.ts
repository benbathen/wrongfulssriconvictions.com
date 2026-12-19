import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { PDFDocumentProxy, PdfViewerComponent } from 'ng2-pdf-viewer';

export type TimelineCategory = 'all' | 'trials' | 'enforcement' | 'mdl';

export interface LitigationMilestone {
  id: string;
  date: string;
  title: string;
  summary: string;
  citation: string;
  category: Exclude<TimelineCategory, 'all'>;
  categoryLabel: string;
}

export interface PediatricTrialRow {
  study: string;
  drug: string;
  population: string;
  primaryPValue: string;
  secondaryEndpoints: string;
  outcome: string;
}

const PEDIATRIC_TRIALS: PediatricTrialRow[] = [
  {
    study: 'Study 94404',
    drug: 'Celexa (citalopram)',
    population: '244 adolescents (ages 13–18, Europe)',
    primaryPValue: 'Negative (p = 0.791)',
    secondaryEndpoints: 'All 9 negative (p = 0.853–1.000)',
    outcome: 'Negative — concealed from physicians for 3 years; unpublished until 2006'
  },
  {
    study: 'Study CIT-MD-18',
    drug: 'Celexa (citalopram)',
    population: '174 children & adolescents (ages 7–17, U.S.)',
    primaryPValue: 'p = 0.052* (OC p = 0.167)',
    secondaryEndpoints: 'All 4 negative at Week 8 (p = 0.105–0.309)',
    outcome: 'Negative when 9 unblinded pink-pill patients are excluded; misrepresented as positive'
  },
  {
    study: 'Study SCT-MD-15',
    drug: 'Lexapro (escitalopram)',
    population: '264 children & adolescents (ages 6–17)',
    primaryPValue: 'p = 0.310',
    secondaryEndpoints: 'All negative (p = 0.057–0.317)',
    outcome: 'Negative across every primary, secondary, and responder endpoint'
  },
  {
    study: 'Study SCT-MD-32',
    drug: 'Lexapro (escitalopram)',
    population: '316 adolescents (ages 12–17; 259 completed)',
    primaryPValue: 'Statistically positive (OC negative)',
    secondaryEndpoints: '3.4-pt gap on 113-pt scale; ES 0.27; NNT 8.75',
    outcome: 'Clinically negligible margin; bridged to MD-18 to win March 2009 approval'
  }
];

const LITIGATION_TIMELINE: LitigationMilestone[] = [
  {
    id: 'levothroid-start',
    date: 'Early 1990s',
    title: 'Unapproved Levothroid Distribution Begins',
    summary:
      'Forest Pharmaceuticals begins commercially distributing Levothroid (oral levothyroxine sodium) in interstate commerce without obtaining FDA New Drug Application (NDA) approval.',
    citation: 'DOJ Press Release 10-1028 (Sept. 15, 2010)',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'fda-levothroid-rule',
    date: '1997',
    title: 'FDA Classifies Levothroid as a "New Drug"',
    summary:
      'FDA announces that oral levothyroxine sodium products are "new drugs" under the FDCA and gives manufacturers four years—until August 14, 2001—to submit required studies and obtain NDA approval.',
    citation: 'DOJ Press Release 10-1028; Civil Settlement ¶ II.G.3',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'offlabel-kickbacks',
    date: 'Jan. 1998 – Dec. 2005',
    title: 'Illegal Off-Label Promotion & Physician Kickbacks (Covered Conduct)',
    summary:
      'Forest promotes Celexa and Lexapro to doctors for unapproved pediatric depression and pays illegal kickbacks—cash disguised as grants or consulting fees, expensive meals, and lavish entertainment—causing false claims to Medicaid, TRICARE, FEHBP, and the VA. Sworn testimony later showed inappropriate pediatric promotion continued through 2009.',
    citation: 'Civil Settlement ¶ II.G.1–2; 2016 Depo. of G. Azzari (SVP of Sales)',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'md18-unblinding',
    date: 'March 8–15, 2000',
    title: 'MD-18 Pink-Pill Unblinding & "Masterful Euphemisms" Emails',
    summary:
      'Forest discovers a packaging error dispensed pink, oval, Forest-stamped commercial Celexa tablets to 9 randomized patients in Study CIT-MD-18. Senior Medical Director Dr. Charles Flicker warns that "the integrity of the blind was unmistakenly violated," while Regulatory Affairs Manager Amy Rubin replies that her job is creating "masterful euphemisms to protect Medical and Marketing." Forest sends the softened phrasing to the FDA but promises to exclude the unblinded patients from primary efficacy analysis.',
    citation: 'Internal Emails MDL-FOREM0030386, MDL-FOREM0030359, MDL-FOREM0030382',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'study-results-2001',
    date: 'July 16 & Aug. 2001',
    title: 'Both Celexa Pediatric Trials Fail; Forest Suppresses 94404 & Alters MD-18',
    summary:
      'On July 16, 2001, partner Lundbeck notifies Forest that European Study 94404 (244 adolescents) failed on every endpoint. In August 2001, MD-18 results show the trial is also negative (p = 0.052) when the 9 unblinded patients are excluded as promised. Forest suppresses 94404 and folds the unblinded patients back into MD-18’s main analysis.',
    citation: 'Baum Hedlund Memo to USAO (Jan. 24, 2018), pp. 5–6, 10–12',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'levothroid-phasedown',
    date: 'Aug. 14, 2001',
    title: 'Forest Defies FDA Levothroid Phase-Down Schedule',
    summary:
      'Instead of complying with the FDA’s mandatory two-year phase-down after the August 14, 2001 NDA deadline, Forest deliberately increases shipments of unapproved Levothroid and fails to inform CMS that the drug no longer qualifies for federal healthcare reimbursement.',
    citation: 'Civil Settlement ¶ II.G.3; DOJ Press Release 10-1028',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'acnp-ghostwriting',
    date: 'Dec. 2001',
    title: 'Ghostwritten MD-18 Presentation Launches Pediatric Marketing Push',
    summary:
      'Paid investigator Dr. Karen Wagner presents ghost-authored "positive" MD-18 slides at the ACNP conference in Hawaii without disclosing Study 94404, the negative secondary endpoints, or the unblinding error. Forest immediately launches a PR campaign and nationwide CME series.',
    citation: 'Baum Hedlund Memo to USAO, pp. 37–39',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'fda-submissions-2002',
    date: 'March 21 & April 8, 2002',
    title: 'Misleading Final Study Reports Submitted to FDA',
    summary:
      'Forest submits Study 94404 to the FDA on March 21, 2002 and the MD-18 final report on April 8, 2002—reneging on its March 2000 promise by including the 9 unblinded patients in primary efficacy analysis, claiming they were "otherwise blinded," and burying the excluded analysis in an appendix.',
    citation: 'Study 94404 Report; Study MD-18 Report pp. 1, 44, 70, 244',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'fda-na-letter',
    date: 'Sept. 23–25, 2002',
    title: 'FDA Rejects Celexa Pediatric Claim; Forest Plans Lexapro "Bridging Trial"',
    summary:
      'FDA issues a Not Approvable letter denying pediatric approval for Celexa because Study 94404 was negative. In a September 25, 2002 internal email, Forest executives note they can pair a future positive Lexapro study with MD-18 as a "bridging trial" to win pediatric approval for Lexapro.',
    citation: 'FDA Letter (Sept. 23, 2002); Email FCAEJM0001025 (Sept. 25, 2002)',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'qui-tam-filings',
    date: '2002 – 2005',
    title: 'Three Whistleblower False Claims Act Lawsuits Filed in Massachusetts',
    summary:
      'Private whistleblowers file federal qui tam actions in the U.S. District Court for the District of Massachusetts: United States ex rel. Constance Conrad (No. 02-11738-NG), United States ex rel. Christopher R. Gobble (No. 03-10395-NMG), and United States ex rel. Joseph Piacentile (No. 05-10201-NMG).',
    citation: 'Civil Settlement Agreement ¶ II.C.1–3',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'md15-failure',
    date: 'Dec. 9, 2002 – 2004',
    title: 'Lexapro Pediatric Study MD-15 Fails Across All Endpoints',
    summary:
      'Forest initiates Study SCT-MD-15 evaluating Lexapro in 264 children and adolescents (ages 6–17). Every primary (p = 0.310) and secondary efficacy endpoint is negative.',
    citation: 'Study MD-15 Report pp. 1, 100–105',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'obstruction-2003',
    date: '2003 & Aug. 7–9, 2003',
    title: 'Cincinnati Inspection Obstruction & St. Louis Overtime Shipping Blitz',
    summary:
      'During a 2003 FDA inspection of Forest’s Cincinnati plant, management falsely tells FDA investigators a portable humidifier was merely stored—not used for humidity control. After an August 7, 2003 FDA warning letter terminating unapproved Levothroid distribution, Forest orders St. Louis warehouse staff to work overtime until ~1:00 a.m. shipping as much unapproved product as possible before halting on August 9, 2003.',
    citation: 'DOJ Press Release 10-1028 (Sept. 15, 2010)',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'nyt-expose-2004',
    date: 'June 2004',
    title: 'Ghostwritten MD-18 Paper Published; NY Times Exposes Hidden Study 94404',
    summary:
      'The ghostwritten MD-18 paper appears in the American Journal of Psychiatry (June 2004) under Dr. Karen Wagner’s name without disclosing commercial writers or unblinding. On June 21, 2004, The New York Times exposes Forest’s concealment of Study 94404, forcing a June 24 press release.',
    citation: '161 Am. J. Psych. 1079 (June 2004); NY Times (June 21, 2004)',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'fda-bridge-md32',
    date: 'Nov. 16, 2004 – May 2007',
    title: 'FDA Bridging Agreement & Lexapro Adolescent Study MD-32',
    summary:
      'Relying on the belief that MD-18 was positive, the FDA confirms on November 16, 2004 that one additional positive adolescent study will suffice for Lexapro approval. Forest conducts Study SCT-MD-32 (2005 – May 2007; 316 adolescents), achieving statistical significance on a 3.4-point margin (113-point scale; effect size 0.27; NNT 8.75) while observed cases remain negative.',
    citation: 'FDA Letter (Nov. 16, 2004); Study MD-32 Report pp. 1, 54, 58, 158',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'us-intervention',
    date: 'Nov. 14, 2008 & Feb. 13, 2009',
    title: 'United States & 12 States + D.C. Intervene in Whistleblower Suits',
    summary:
      'The United States formally intervenes in the Gobble and Piacentile qui tam suits on November 14, 2008. On February 13, 2009, the United States files its Complaint in Intervention alongside D.C. and 12 states (CA, DE, FL, IL, MA, MI, NY, OK, TX, VA, WI, plus D.C.).',
    citation: 'Civil Settlement Agreement ¶ II.D',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'lexapro-approval',
    date: 'March 19, 2009',
    title: 'FDA Approves Lexapro for Adolescents Based on Misrepresented MD-18',
    summary:
      'Without re-reviewing MD-18’s raw statistical data, FDA Division Director Dr. Thomas Laughren approves Lexapro for adolescent MDD (ages 12–17) by bridging MD-32 to MD-18. In August 2009, the American Journal of Psychiatry publishes an Editor’s Note faulting the 2004 Wagner paper for undisclosed commercial ghostwriting.',
    citation: 'Lexapro Approval Letter (March 19, 2009); 166 Am. J. Psych. 942 (Aug. 2009)',
    category: 'trials',
    categoryLabel: 'Clinical Trial Fraud'
  },
  {
    id: 'global-settlement-2010',
    date: 'Sept. 15, 2010',
    title: 'Forest Pleads Guilty & Agrees to Pay Over $313 Million',
    summary:
      'In United States v. Forest Pharmaceuticals, Inc., Cr. No. 10-10294-NG (D. Mass.), Forest agrees to plead guilty to 1 felony obstruction count and 2 FDCA misdemeanor counts ($150M fine + $14M forfeiture), pay $149,158,057.66 plus interest to settle civil False Claims Act suits, and sign a 5-year HHS-OIG Corporate Integrity Agreement. Not a single executive serves prison time.',
    citation: 'DOJ Press Release 10-1028; Civil Settlement ¶ III.1',
    category: 'enforcement',
    categoryLabel: 'Regulatory & Criminal'
  },
  {
    id: 'mdl-depositions-2016',
    date: 'Oct. – Dec. 2016 & 2017',
    title: 'Unsealed Federal MDL Depositions Expose the MD-18 Cover-Up',
    summary:
      'In Master Docket 09-MD-2067-NMG (D. Mass.), sworn depositions of Forest corporate representative Steven L. Closter (Oct. 6, 2016), biostatistician Jianqing Jin (Oct. 21, 2016), Dr. Charles Flicker (Nov. 4, 2016), Dr. Ivan P. Gergel (Dec. 20, 2016), Dr. William Heydorn, SVP Gerard J. Azzari, and former FDA official Dr. Thomas Laughren (2017) confirm MD-18 was negative without the 9 unblinded patients and that Laughren would not have approved Lexapro for adolescents had he known.',
    citation: 'In re Celexa & Lexapro Mktg. & Sales Practices Litig., 09-MD-2067-NMG',
    category: 'mdl',
    categoryLabel: 'Unsealed MDL Record'
  },
  {
    id: 'baum-memo-2018',
    date: 'Jan. 24, 2018',
    title: '56-Page Evidentiary Memorandum Urges DOJ to Reopen Prosecution',
    summary:
      'Baum, Hedlund, Aristei & Goldman, P.C. delivers a formal letter, 56-page memorandum, and 79 unsealed exhibits to USAO Affirmative Civil Enforcement Chief Gregg Shapiro demonstrating that Forest misled both the FDA and federal prosecutors about MD-18 to secure Lexapro’s 2009 approval and negotiate reduced 2010 penalties.',
    citation: 'Baum Hedlund Letter & Memo to USAO (Jan. 24, 2018)',
    category: 'mdl',
    categoryLabel: 'Unsealed MDL Record'
  }
];

@Component({
  selector: 'app-forrest',
  imports: [MatIconModule, RouterLink, PdfViewerComponent],
  templateUrl: './forrest.component.html',
  styleUrls: ['./forrest.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForrestComponent {
  readonly pdfSrc = '/assets/pdf/Forrest_Laboratories.pdf';
  readonly pediatricTrials = PEDIATRIC_TRIALS;

  readonly selectedFilter = signal<TimelineCategory>('all');
  readonly currentPage = signal(1);
  readonly totalPages = signal(3);
  readonly zoom = signal(1);
  readonly pdfLoading = signal(true);
  readonly pdfError = signal(false);

  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));

  readonly filteredTimeline = computed(() => {
    const active = this.selectedFilter();
    if (active === 'all') {
      return LITIGATION_TIMELINE;
    }
    return LITIGATION_TIMELINE.filter((item) => item.category === active);
  });

  readonly filterOptions: { id: TimelineCategory; label: string }[] = [
    { id: 'all', label: 'All Events (19)' },
    { id: 'enforcement', label: 'DOJ & Criminal' },
    { id: 'trials', label: 'Clinical Trial Fraud' },
    { id: 'mdl', label: 'Unsealed MDL Record' }
  ];

  setFilter(category: TimelineCategory): void {
    this.selectedFilter.set(category);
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
    this.zoom.update((z) => Math.max(0.6, Math.round((z - 0.15) * 100) / 100));
  }

  zoomIn(): void {
    this.zoom.update((z) => Math.min(1.75, Math.round((z + 0.15) * 100) / 100));
  }

  resetZoom(): void {
    this.zoom.set(1);
  }

  onPdfLoaded(pdf: PDFDocumentProxy): void {
    this.totalPages.set(pdf.numPages || 3);
    this.pdfLoading.set(false);
    this.pdfError.set(false);
  }

  onPdfError(): void {
    this.pdfLoading.set(false);
    this.pdfError.set(true);
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }
}
