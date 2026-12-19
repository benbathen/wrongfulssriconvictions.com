import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, AfterViewInit, ViewChild, ElementRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { FaersServiceService } from '../faers-service.service';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

export interface LightboxExhibit {
  src: string;
  alt: string;
  caption: string;
}

@Component({
  selector: 'app-introduction',
  imports: [CommonModule, RouterModule, ReactiveFormsModule, MatTooltipModule, MatIconModule, PdfReaderComponent],
  templateUrl: './introduction.component.html',
  styleUrls: ['./introduction.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscapeKey()'
  }
})
export class IntroductionComponent implements OnInit, AfterViewInit {

  @ViewChild('fdaVideo', { static: false }) fdaVideo!: ElementRef<HTMLVideoElement>;

  public dna_evidence = 'dna_evidence';
  public medicationguide = '/assets/pdf/Lexapro_Medication_Guide.pdf';
  public showModal = false;
  public modalSubmitted = false;
  public readonly lightboxExhibit = signal<LightboxExhibit | null>(null);

  public subscribeForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    location: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] })
  });

  constructor(public service: FaersServiceService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    try {
      const hasSeenModal = typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem('wrongfulconvictions-modal-seen')
        : 'true';

      this.showModal = false;
      this.modalSubmitted = !!hasSeenModal;
    } catch {
      this.showModal = false;
    }

    if (this.service.statsSignal().size === 0 && !this.service.loadingSignal()) {
      this.service.refreshLexaproCounts(true);
    }
  }

  ngAfterViewInit(): void {
    if (this.fdaVideo) {
      this.fdaVideo.nativeElement.muted = true;
      this.fdaVideo.nativeElement.volume = 0;
    }
  }

  getStatDisplay(term: string): string {
    const val = this.service.getStat(term);
    if (val !== undefined) {
      return val.toLocaleString();
    }
    return this.service.loadingSignal() ? '…' : '—';
  }

  getTermRoute(term: string): string | null {
    const key = term.trim().toLowerCase();
    if (key === 'akathisia') {
      return '/akathisia';
    }
    if (key === 'tardive dyskinesia') {
      return '/tardive-dyskinesia';
    }
    return null;
  }

  retryFaers(): void {
    this.service.refreshLexaproCounts(true);
  }

  openLightbox(src: string, alt: string, caption: string): void {
    this.lightboxExhibit.set({ src, alt, caption });
  }

  closeLightbox(): void {
    this.lightboxExhibit.set(null);
  }

  onEscapeKey(): void {
    if (this.lightboxExhibit()) {
      this.closeLightbox();
    } else if (this.showModal) {
      this.closeModal();
    }
  }

  closeModal(): void {
    this.showModal = false;
    try {
      localStorage.setItem('wrongfulconvictions-modal-seen', 'true');
    } catch {
      // ignore storage errors
    }
    this.cdr.markForCheck();
  }

  submitForm(): void {
    if (this.subscribeForm.invalid) return;
    console.log('User submitted:', this.subscribeForm.getRawValue());
    this.modalSubmitted = true;
    this.cdr.markForCheck();

    setTimeout(() => {
      this.closeModal();
    }, 2000);
  }
}
