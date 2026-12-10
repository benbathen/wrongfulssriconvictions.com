import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { FaersServiceService } from '../faers-service.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-introduction',
  templateUrl: './introduction.component.html',
  styleUrls: ['./introduction.component.sass']
})
export class IntroductionComponent implements OnInit, AfterViewInit {

  @ViewChild('fdaVideo', { static: false }) fdaVideo!: ElementRef<HTMLVideoElement>;

  public dna_evidence = "dna_evidence";
  public medicationguide = "/assets/pdf/Lexapro_Medication_Guide.pdf";
  public showModal = false;
  public modalSubmitted = false;

  public userInfo = {
    name: '',
    location: '',
    email: ''
  };

  constructor(public service: FaersServiceService) {

   }

  ngOnInit(): void {
    // Guard localStorage access and avoid auto-opening modal to prevent flicker
    try {
      const hasSeenModal = typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem('wrongfulconvictions-modal-seen')
        : 'true';

      // Do not auto-open the modal on page load; users can open it via a future explicit trigger
      // Keeping this logic so we can easily re-enable with a condition if needed.
      this.showModal = false;
      this.modalSubmitted = !!hasSeenModal;
    } catch {
      // If localStorage is unavailable (e.g., privacy mode), default to not showing the modal
      this.showModal = false;
    }
  }

  ngAfterViewInit(): void {
    // Ensure the FDA video is muted when the component initializes
    if (this.fdaVideo) {
      this.fdaVideo.nativeElement.muted = true;
      this.fdaVideo.nativeElement.volume = 0;
    }
  }

  closeModal(): void {
    this.showModal = false;
    localStorage.setItem('wrongfulconvictions-modal-seen', 'true');
  }

  submitForm(): void {
    // Store user info (you can replace this with an HTTP call to your backend)
    console.log('User submitted:', this.userInfo);
    
    // Here you would typically send this to your backend API
    // this.http.post('/api/subscribers', this.userInfo).subscribe(...);
    
    this.modalSubmitted = true;
    
    // Close modal after 2 seconds
    setTimeout(() => {
      this.closeModal();
    }, 2000);
  }

}
