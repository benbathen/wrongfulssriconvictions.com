import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PDFDocumentProxy, PdfViewerComponent } from 'ng2-pdf-viewer';
import { LinkedTextComponent } from '../shared/linked-text.component';

export type StudyCategory = 'all' | 'violence' | 'akathisia' | 'forensic' | 'clinical';

export interface ResearchStudy {
  id: string;
  title: string;
  authors: string;
  source: string;
  year: string;
  pages: number;
  category: Exclude<StudyCategory, 'all'>;
  categoryLabel: string;
  summary: string;
  pdfPath: string;
  externalUrl?: string;
  externalLabel?: string;
  featured?: boolean;
}

const STUDIES: ResearchStudy[] = [
  {
    id: 'glenmullen-plos-2010',
    title: 'Prescription Drugs Associated with Reports of Violence Towards Others',
    authors: 'Thomas J. Moore, Joseph Glenmullen, Curt D. Furberg',
    source: 'PLOS ONE',
    year: '2010',
    pages: 5,
    category: 'violence',
    categoryLabel: 'Violence & Aggression',
    summary:
      'Analysis of FDA Adverse Event Reporting System (FAERS) data identifying prescription drugs disproportionately associated with reports of violence, highlighting varenicline and serotonergic antidepressants.',
    pdfPath: '/assets/pdf/scientific_research_studies/GlenmullenPlosOneReport.PDF',
    externalUrl: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0015337',
    externalLabel: 'PLOS ONE',
    featured: true
  },
  {
    id: 'breggin-spellbinding-2007',
    title: 'Intoxication Anosognosia: The Spellbinding Effect of Psychiatric Drugs',
    authors: 'Peter R. Breggin, M.D.',
    source: 'International Journal of Risk & Safety in Medicine',
    year: '2007',
    pages: 13,
    category: 'clinical',
    categoryLabel: 'Clinical Safety',
    summary:
      'Clinical examination of medication-induced intoxication anosognosia explaining why patients often fail to recognize drug-induced cognitive and behavioral changes in themselves.',
    pdfPath: '/assets/pdf/scientific_research_studies/Breggin_Medication_Spellbinding.pdf',
    externalUrl: 'https://breggin.com/intoxication-anosognosia-medication-spellbinding/',
    externalLabel: 'Author Archive',
    featured: true
  },
  {
    id: 'preda-2001',
    title: 'Antidepressant-Associated Mania and Psychosis Resulting in Psychiatric Admissions',
    authors: 'Adrian Preda, M.D., Rebecca W. MacLean, M.D., Carolyn M. Mazure, Ph.D., Malcolm B. Bowers, Jr., M.D.',
    source: 'Journal of Clinical Psychiatry',
    year: '2001',
    pages: 4,
    category: 'clinical',
    categoryLabel: 'Clinical Safety',
    summary:
      'Retrospective review finding that roughly 8% to 11% of psychiatric hospital admissions were associated with antidepressant-induced mania and acute psychosis.',
    pdfPath: '/assets/pdf/scientific_research_studies/Preda-2001-antidepres-assoc-mania-psychosis.pdf',
    externalUrl: 'https://pubmed.ncbi.nlm.nih.gov/11235925/',
    externalLabel: 'PubMed',
    featured: true
  },
  {
    id: 'sharma-bmj-2016',
    title: 'Suicidality and Aggression During Antidepressant Treatment: Systematic Review and Meta-Analyses',
    authors: 'Tarang Sharma, Louise Schow Guski, Nanna Freund, Peter C. Gøtzsche',
    source: 'The BMJ (Nordic Cochrane Centre)',
    year: '2016',
    pages: 10,
    category: 'violence',
    categoryLabel: 'Violence & Aggression',
    summary:
      'Systematic review and meta-analysis of clinical study reports evaluating suicidality, akathisia, and aggression during SSRI and SNRI treatment.',
    pdfPath: '/assets/pdf/scientific_research_studies/bmj.i65.full.pdf'
  },
  {
    id: 'bielefeldt-2016',
    title: 'Precursors to Suicidality and Violence on Antidepressants: Systematic Review in Healthy Volunteers',
    authors: 'Andreas Ø. Bielefeldt, Pia B. Danborg, Peter C. Gøtzsche',
    source: 'Journal of the Royal Society of Medicine',
    year: '2016',
    pages: 12,
    category: 'violence',
    categoryLabel: 'Violence & Aggression',
    summary:
      'Systematic review quantifying the emergence of harms and precursors to suicidality and violence in adult healthy volunteer trials without underlying psychiatric illness.',
    pdfPath: '/assets/pdf/scientific_research_studies/JournalOfForensicMedicine.pdf'
  },
  {
    id: 'rouve-french-2011',
    title: 'Prescribed Drugs and Violence: A Case/Noncase Study in the French PharmacoVigilance Database',
    authors: 'Nadège Rouve, Haleh Bagheri, Norbert Telmon, Jean-Louis Montastruc, et al.',
    source: 'European Journal of Clinical Pharmacology',
    year: '2011',
    pages: 10,
    category: 'violence',
    categoryLabel: 'Violence & Aggression',
    summary:
      'National pharmacovigilance analysis identifying serotonergic antidepressants, dopaminergic agonists, and benzodiazepines as primary drug classes linked to aggressive behaviour.',
    pdfPath: '/assets/pdf/scientific_research_studies/FrenchPharmacovigilenceStudy.pdf'
  },
  {
    id: 'lareb-pharmacogenomics-2017',
    title: 'Aggressive Behavior Following the Use of Antidepressants and Pharmacogenomic Factors',
    authors: 'Netherlands Pharmacovigilance Centre Lareb Research Group',
    source: 'Pharmacogenomics',
    year: '2017',
    pages: 8,
    category: 'violence',
    categoryLabel: 'Violence & Aggression',
    summary:
      'Pharmacogenomics research examining reports of aggressive behavior associated with selective serotonin reuptake inhibitors and metabolic vulnerability.',
    pdfPath: '/assets/pdf/scientific_research_studies/Artikel Lareb.pdf'
  },
  {
    id: 'lucire-crotty-2011',
    title: 'Antidepressant-Induced Akathisia-Related Homicides Associated with Diminishing Mutations in Metabolizing Genes',
    authors: 'Yolande Lucire, Christopher Crotty',
    source: 'Pharmacogenomics and Personalized Medicine',
    year: '2011',
    pages: 17,
    category: 'akathisia',
    categoryLabel: 'Akathisia & Pharmacogenetics',
    summary:
      'Case series and review documenting cytochrome P450 variant alleles in patients who developed severe akathisia and behavioral toxicity on antidepressants.',
    pdfPath: '/assets/pdf/scientific_research_studies/antidepressant-induced-akathisia.pdf'
  },
  {
    id: 'eikelenboom-cyp450-2016',
    title: 'The Relevance of Cytochrome P450 Polymorphism in Forensic Medicine and Akathisia-Related Violence and Suicide',
    authors: 'Selma J.M. Eikelenboom-Schieveld, Yolande Lucire, James C. Fogleman',
    source: 'Journal of Forensic and Legal Medicine (University of Denver)',
    year: '2016',
    pages: 7,
    category: 'akathisia',
    categoryLabel: 'Akathisia & Pharmacogenetics',
    summary:
      'Forensic investigation of how CYP450 genetic polymorphisms alter antidepressant metabolism and precipitate akathisia-related violence and self-harm.',
    pdfPath: '/assets/pdf/scientific_research_studies/CYP450_Akathisia_UniversityOfDenver.pdf'
  },
  {
    id: 'wich-john-marshall-2015',
    title: 'The Little "Black" Pill: Dressing Unlikely Murderers for Defense Success',
    authors: 'Cassandra Wich',
    source: 'The John Marshall Law Review, Vol. 48, Issue 3',
    year: '2015',
    pages: 31,
    category: 'forensic',
    categoryLabel: 'Legal & Forensic',
    summary:
      'Law review analysis of involuntary intoxication defenses and evidentiary challenges in criminal prosecutions involving SSRI adverse reactions.',
    pdfPath: '/assets/pdf/scientific_research_studies/JohnMarshallReview.pdf'
  },
  {
    id: 'myers-vondruska',
    title: 'Murder, Minors, Selective Serotonin Reuptake Inhibitors, and the Involuntary Intoxication Defense',
    authors: 'Wade C. Myers, M.D., Monica A. Vondruska, J.D., LL.M.',
    source: 'Journal of the American Academy of Psychiatry and the Law',
    year: '2008',
    pages: 10,
    category: 'forensic',
    categoryLabel: 'Legal & Forensic',
    summary:
      'Clinical and legal examination of the Model Penal Code involuntary intoxication defense in criminal cases involving prescribed SSRIs.',
    pdfPath: '/assets/pdf/scientific_research_studies/Murder_Minors_Selective_Serotonin_Reuptake_Inhibitors.pdf'
  },
  {
    id: 'prozac-crime-victim',
    title: 'Prozac and Crime: Who Is the Victim?',
    authors: 'Legal & Forensic Case Review',
    source: 'Criminal Justice & Psychopharmacology Review',
    year: '1999',
    pages: 11,
    category: 'forensic',
    categoryLabel: 'Legal & Forensic',
    summary:
      'Review of U.S. criminal proceedings examining how courts evaluate psychiatric medication defenses and criminal culpability.',
    pdfPath: '/assets/pdf/scientific_research_studies/Prozac_And_Crime_Who_Is_The_Victim.pdf'
  },
  {
    id: 'gotzsche-corporate-crime-2012',
    title: 'Corporate Crime in the Pharmaceutical Industry Is Common, Serious and Repetitive',
    authors: 'Peter C. Gøtzsche, M.D., DrMedSci, MSc',
    source: 'Nordic Cochrane Centre (Extended BMJ Analysis)',
    year: '2012',
    pages: 18,
    category: 'forensic',
    categoryLabel: 'Legal & Forensic',
    summary:
      'Long-form documentation of regulatory enforcement actions, undisclosed clinical trial harms, and pharmaceutical marketing violations.',
    pdfPath: '/assets/pdf/scientific_research_studies/Corporate-crime-long-version.pdf'
  },
  {
    id: 'max-planck-escitalopram-2014',
    title: 'Escitalopram Alters Functional Brain Architecture in a Matter of Hours',
    authors: 'Max Planck Institute for Human Cognitive and Brain Sciences',
    source: 'Max-Planck-Gesellschaft Research Report',
    year: '2014',
    pages: 2,
    category: 'clinical',
    categoryLabel: 'Clinical Safety',
    summary:
      'Neuroimaging findings showing that a single dose of escitalopram produces rapid, measurable changes in whole-brain functional connectivity within three hours.',
    pdfPath: '/assets/pdf/scientific_research_studies/Max-Planck-Gesellschaft.pdf'
  },
  {
    id: 'healy-farquhar-1998',
    title: 'Immediate Effects of Droperidol in Healthy Volunteers',
    authors: 'David Healy, Grant Farquhar',
    source: 'Human Psychopharmacology',
    year: '1998',
    pages: 8,
    category: 'akathisia',
    categoryLabel: 'Akathisia & Pharmacogenetics',
    summary:
      'Controlled study of subjective and behavioral akathisia responses in healthy volunteers following neuroleptic exposure.',
    pdfPath: '/assets/pdf/scientific_research_studies/Healy1998.pdf'
  },
  {
    id: 'medically-induced-tremor-2005',
    title: 'Drug-Induced Tremors: Classification, Mechanisms, and Clinical Management',
    authors: 'Clinical Neurology Review',
    source: 'The Lancet Neurology, Vol. 4',
    year: '2005',
    pages: 11,
    category: 'akathisia',
    categoryLabel: 'Akathisia & Pharmacogenetics',
    summary:
      'Neurological review of medication-induced postural, kinetic, and resting tremors caused by antidepressants and neuroactive agents.',
    pdfPath: '/assets/pdf/scientific_research_studies/medicallyInducedTremor.pdf'
  },
  {
    id: 'yassa-1989',
    title: 'Functional Impairment in Tardive Dyskinesia: Medical and Psychosocial Dimensions',
    authors: 'R. Yassa',
    source: 'Acta Psychiatrica Scandinavica',
    year: '1989',
    pages: 3,
    category: 'akathisia',
    categoryLabel: 'Akathisia & Pharmacogenetics',
    summary:
      'Clinical evaluation of motor impairment, gait disturbance, and psychosocial consequences associated with tardive dyskinesia.',
    pdfPath: '/assets/pdf/scientific_research_studies/Yassa.pdf'
  },
  {
    id: 'antonuccio-1999',
    title: 'Raising Questions About Antidepressants',
    authors: 'David O. Antonuccio, William G. Danton, Garland Y. DeNelsky, Roger P. Greenberg, James S. Gordon',
    source: 'Psychotherapy and Psychosomatics',
    year: '1999',
    pages: 15,
    category: 'clinical',
    categoryLabel: 'Clinical Safety',
    summary:
      'Critical review of antidepressant clinical trial methodology, publication bias, risk-benefit balance, and adverse event reporting.',
    pdfPath: '/assets/pdf/scientific_research_studies/raising questions about antidepressants .pdf'
  },
  {
    id: 'lovheim-2011',
    title: 'A New Three-Dimensional Model for Emotions and Monoamine Neurotransmitters',
    authors: 'Hugo Lövheim',
    source: 'Medical Hypotheses (Umeå University)',
    year: '2011',
    pages: 8,
    category: 'clinical',
    categoryLabel: 'Clinical Safety',
    summary:
      'Neurobiological framework modeling the interaction between serotonin, dopamine, and noradrenaline levels in emotional states and behavioral regulation.',
    pdfPath: '/assets/pdf/scientific_research_studies/Lovheim2011.pdf'
  },
  {
    id: 'torrent-fda-inspection-2020',
    title: 'Torrent Manufacturing Plant Inspection Findings — FDA Investigation',
    authors: 'AboutLawsuits.com Regulatory Report',
    source: 'FDA Inspection Coverage',
    year: '2020',
    pages: 7,
    category: 'clinical',
    categoryLabel: 'Clinical Safety',
    summary:
      'Documentation of FDA inspection findings regarding pharmaceutical quality control and generic drug manufacturing compliance.',
    pdfPath: '/assets/pdf/scientific_research_studies/TorrentsLosartanManufacturingPlantHadNumerousIssues.pdf'
  }
];

@Component({
  selector: 'app-scientific-research',
  imports: [PdfViewerComponent, MatIconModule, RouterLink, LinkedTextComponent],
  templateUrl: './scientific-research.component.html',
  styleUrls: ['./scientific-research.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScientificResearchComponent {
  private readonly readerSection = viewChild<ElementRef<HTMLElement>>('documentReader');

  readonly allStudies = STUDIES;
  readonly featuredStudies = STUDIES.filter((s) => s.featured);
  readonly totalStudyCount = STUDIES.length;

  readonly selectedStudy = signal<ResearchStudy>(STUDIES[0]);
  readonly selectedCategory = signal<StudyCategory>('all');
  readonly searchQuery = signal<string>('');
  readonly currentPage = signal<number>(1);
  readonly totalPages = signal<number>(STUDIES[0].pages);
  readonly zoom = signal<number>(1);
  readonly pdfLoading = signal<boolean>(true);
  readonly pdfError = signal<boolean>(false);

  readonly categories: { key: StudyCategory; label: string; count: number }[] = [
    { key: 'all', label: 'All Studies', count: STUDIES.length },
    {
      key: 'violence',
      label: 'Violence & Aggression',
      count: STUDIES.filter((s) => s.category === 'violence').length
    },
    {
      key: 'akathisia',
      label: 'Akathisia & Genetics',
      count: STUDIES.filter((s) => s.category === 'akathisia').length
    },
    {
      key: 'forensic',
      label: 'Legal & Forensic',
      count: STUDIES.filter((s) => s.category === 'forensic').length
    },
    {
      key: 'clinical',
      label: 'Clinical Safety',
      count: STUDIES.filter((s) => s.category === 'clinical').length
    }
  ];

  readonly selectedPdfSrc = computed(() => encodeURI(this.selectedStudy().pdfPath));
  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));

  readonly filteredStudies = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();

    return STUDIES.filter((study) => {
      const matchesCategory = category === 'all' || study.category === category;
      if (!matchesCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        study.title.toLowerCase().includes(query) ||
        study.authors.toLowerCase().includes(query) ||
        study.source.toLowerCase().includes(query) ||
        study.summary.toLowerCase().includes(query) ||
        study.year.includes(query)
      );
    });
  });

  encodePdfUrl(path: string): string {
    return encodeURI(path);
  }

  selectStudy(study: ResearchStudy, shouldScroll = true): void {
    if (this.selectedStudy().id !== study.id) {
      this.selectedStudy.set(study);
      this.currentPage.set(1);
      this.totalPages.set(study.pages);
      this.zoom.set(1);
      this.pdfLoading.set(true);
      this.pdfError.set(false);
    }

    if (shouldScroll) {
      const el = this.readerSection()?.nativeElement;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  setCategory(category: StudyCategory): void {
    this.selectedCategory.set(category);
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.searchQuery.set(target?.value ?? '');
  }

  clearFilters(): void {
    this.selectedCategory.set('all');
    this.searchQuery.set('');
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
    this.totalPages.set(pdf.numPages || this.selectedStudy().pages);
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
