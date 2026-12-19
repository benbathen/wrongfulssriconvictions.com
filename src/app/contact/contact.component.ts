import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

const CC_RECIPIENTS: readonly string[] = [
  'Kristen.Chenelia@doj.ca.gov',
  'Greg.gain@sdcda.org',
  'cherie.somerville@sdcda.org',
  'joel.madero@sdcda.org',
  'michael.runyon@sdcda.org',
  'wendy.patrick@sdcda.org',
  'lisa.weinreb@sdcda.org',
  'brendan.mchugh@sdcda.org',
  'rachel.solov@sdcda.org',
  'sandiegoda@sdcda.org',
  'webteam@sdcda.org',
  'jorge.duran@sdcda.org',
  'paul.libassi@sdcda.org',
  'keith.lollis@sdcda.org',
  'alberto.martinez@sdcda.org',
  'tracy.prior@sdcda.org',
  'terra.marroquin@sdcda.org',
  'justin.smith@sdcda.org',
  'cally.bright@sdcda.org',
  'tori.mullenix@sdcda.org',
  'ted.fiorito@sdcda.org',
  'michael.ancheta@sdcda.org',
  'mel.sosa@sdcda.org',
  'tanya.sierra@sdcda.org',
  'ana.desantiago@sdcda.org',
  'cameron.celeste@sdcda.org',
  'tom.manning@sdcda.org',
  'jesse.navarro@sdcda.org',
  'dominic.dugo@sdcda.org',
  'paul.greenwood@sdcda.org',
  'felix.salazar@sdcda.org',
  'trisha.amador@sdcda.org',
  'patrick.otoole@sdcda.org',
  'charles.nguyen@sdcda.org',
  'wendy.mazzarella@sdcda.org',
  'leah.wong@sdcda.org',
  'consumer@sdcda.org',
  'publicaffairs@sdcda.org',
  'allison.matthews@sdcda.org',
  'monique.myers@sdcda.org',
  'mark.amador@sdcda.org',
  'cmarti@sdcda.org',
  'taylor.williams@sdcda.org',
  'marco.mercado@sdcda.org',
  'czerwinski@sdcda.org',
  'suzanne.patterson@sdcda.org',
  'richard.king@sdcda.org',
  'danielle.fair@sdcda.org',
  'james.kelly@sdcda.org',
  'james.hoefer@sdcda.org',
  'patricia.ramirez@sdcda.org',
  'kelly.rand@sdcda.org',
  'anthony.johnson@sdcda.org',
  'lisbet.perez@sdcda.org',
  'victor.nunez@sdcda.org',
  'publicinformation@sdcda.org',
  'workplacejustice@sdcda.org',
  'sdconnect@sdcda.org',
  'reform@sdcda.org',
  'hatecrimes@sdcda.org',
  'marla.kingkade@sdcda.org',
  'michelle.ialeggio@sdcda.org',
  'fanny.yu@sdcda.org',
  'hrdirect@sdcda.org',
  'public.affairs@sdcda.org',
  'daexecutivesecretary@sdcda.org',
  'realestatefraudcomplaints@sdcda.org',
  'siboney.salgado-montalvo@sdcda.org',
  'communitygrant@sdcda.org',
  'da.appellate@sdcda.org',
  'jihan.yacoub@sdcda.org',
  'melvin.cuellar@sdcda.org',
  'shane.lynn@sdcda.org',
  'james.simmons@sdcda.org',
  'diane.alvarez@sdcda.org',
  'robert.eacret@sdcda.org',
  'robert.dean@sdcda.org',
  'matthew.williams@sdcda.org',
  'donald.holmes@sdcda.org',
  'ctooth@sdcda.org',
  'robbonta@comcast.net',
  'rob@robbonta.com',
  'rob.bonta@doj.ca.gov',
  'rob.bonta@ca.gov',
  'robbonta@ca.gov',
  'kristenchenelia@yahoo.com',
  'kristenkinnaird@aol.com',
  'benjamin.theule@sdcounty.ca.gov',
  'btheule@gmail.com',
  'ben@theulelaw.com',
  'benjamintheule@co.imperial.ca.us',
  'summer.stephan@sdcda.org',
  'ssontag@cox.net'
];

const INQUIRY_PROMPTS: readonly string[] = [
  "Is the goal of the California Attorney General's office to help doctors who lie under oath to recommend amphetamine-like stimulants that cause homicide and suicide in California?",
  'Is it illegal to lie under oath?',
  "I'm very disappointed in the California Attorney General's office.",
  'How could a patient recognize Akathisia or Tardive Dyskinesia when most doctors cannot?',
  'Please tell the truth in the Ninth Circuit.',
  "Is the San Diego District Attorney's office supposed to help doctors without licenses push drugs in Chula Vista?",
  'Nobody deliberately gives themselves Akathisia.'
];

@Component({
  imports: [RouterLink, MatIconModule, PdfViewerComponent],
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactComponent {
  readonly emailAddress = 'CASRU@sdcda.org';
  readonly pdfSrc = '/assets/pdf/memorandum.pdf';
  readonly inquiryPrompts = INQUIRY_PROMPTS;
  readonly ccCount = CC_RECIPIENTS.length;

  readonly selectedPromptIndex = signal<number>(
    Math.floor(Math.random() * INQUIRY_PROMPTS.length)
  );
  readonly copiedTarget = signal<'none' | 'email' | 'message'>('none');

  // Inline PDF viewer state
  readonly currentPage = signal<number>(1);
  readonly totalPages = signal<number>(1);
  readonly zoom = signal<number>(1);
  readonly pdfLoading = signal<boolean>(true);
  readonly pdfError = signal<boolean>(false);

  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));

  readonly selectedSubject = computed(
    () => this.inquiryPrompts[this.selectedPromptIndex()] ?? this.inquiryPrompts[0]
  );

  readonly emailBodyText = computed(() => {
    const prompt = this.selectedSubject();
    return [
      "It's impossible for patients to notice symptoms of Akathisia or Tardive Dyskinesia in themselves.",
      "Why don't you prosecute the doctor who broke the law in California instead of the victim of medical malpractice outside of California?",
      prompt,
      "4,018 medically induced suicides attributed to Lexapro isn't enough?"
    ].join('\n\n');
  });

  readonly mailtoHref = computed(() => {
    const cc = CC_RECIPIENTS.join(',');
    const subject = encodeURIComponent(this.selectedSubject());
    const body = encodeURIComponent(this.emailBodyText());
    return `mailto:${this.emailAddress}?cc=${encodeURIComponent(cc)}&subject=${subject}&body=${body}`;
  });

  selectPrompt(index: number): void {
    this.selectedPromptIndex.set(index);
  }

  async copyText(target: 'email' | 'message'): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    const text =
      target === 'email'
        ? `${this.emailAddress}, ${CC_RECIPIENTS.join(', ')}`
        : `Subject: ${this.selectedSubject()}\n\n${this.emailBodyText()}`;
    try {
      await navigator.clipboard.writeText(text);
      this.copiedTarget.set(target);
      setTimeout(() => {
        if (this.copiedTarget() === target) {
          this.copiedTarget.set('none');
        }
      }, 2500);
    } catch {
      // Clipboard write unavailable in sandboxed context
    }
  }

  onPdfLoaded(pdf: { numPages: number }): void {
    this.totalPages.set(pdf.numPages || 1);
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
