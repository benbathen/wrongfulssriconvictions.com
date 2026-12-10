import { ChangeDetectorRef, Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaersServiceService } from '../faers-service.service';

@Component({
  selector: 'app-introduction',
  imports: [CommonModule, RouterModule, ReactiveFormsModule, MatTooltipModule],
  templateUrl: './introduction.component.html',
  styleUrls: ['./introduction.component.sass']
})
export class IntroductionComponent implements OnInit, AfterViewInit {

  @ViewChild('fdaVideo', { static: false }) fdaVideo!: ElementRef<HTMLVideoElement>;

  public dna_evidence = "dna_evidence";
  public medicationguide = "/assets/pdf/Lexapro_Medication_Guide.pdf";
  public showModal = false;
  public modalSubmitted = false;

  public subscribeForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    location: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] })
  });

  constructor(public service: FaersServiceService, private cdr: ChangeDetectorRef) {

  }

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
  }

  ngAfterViewInit(): void {
    if (this.fdaVideo) {
      this.fdaVideo.nativeElement.muted = true;
      this.fdaVideo.nativeElement.volume = 0;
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
