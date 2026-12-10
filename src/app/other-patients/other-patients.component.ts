import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-other-patients',
  imports: [CommonModule, MatTooltipModule, PdfViewerComponent],
  templateUrl: './other-patients.component.html',
  styleUrls: ['./other-patients.component.sass']
})
export class OtherPatientsComponent implements OnInit {

  crespiPath = "/assets/pdf/ThibaultDeclarations/DavidCrespiDeclaration.pdf";
  pittmanPath = "/assets/pdf/ThibaultDeclarations/ChristopherPittmanDeclaration.pdf";
  carmichaelPath = "/assets/pdf/ThibaultDeclarations/DavidCarmichaelDeclaration.pdf"
  joubranPath = "/assets/pdf/Feheley_V_Forrest_Laboratories.pdf";
  danyshPath = "/assets/pdf/ThibaultDeclarations/KurtDanyshDeclaration.pdf";
  demenuikPath = "/assets/pdf/ThibaultDeclarations/LeslieDemenuikDeclaration.pdf";
  patient = 'joubran';
  activeSection: string = 'joubran';
  private observer?: IntersectionObserver;
  showIntro = false;

  constructor(private route: ActivatedRoute, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    const ids = ['joubran','clancy','wenke','carmichael','pittman','danysh','demeniuk','richardson','ramos','crespi','lanza','lindsay','yates','jacobs', 'holmes', 'hoffman'];
    // Initialize selected patient from URL fragment if present
    this.route.fragment.subscribe(f => {
      const frag = (f || '').toLowerCase();
      if (frag && ids.includes(frag)) {
        this.patient = frag;
        this.activeSection = frag;
        this.showIntro = false;
        this.cdr.markForCheck();
      }
    });
    const options: IntersectionObserverInit = { root: null, rootMargin: '0px 0px -60% 0px', threshold: 0.1 };
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = entry.target.id;
        if (entry.isIntersecting) {
          this.activeSection = id;
          this.cdr.markForCheck();
        }
      });
    }, options);
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) this.observer?.observe(el);
    });
  }

  // Anchor-only navigation; keep method in case of programmatic scroll needs
  displayVictim(victimName: string) {
    const id = (victimName || '').toLowerCase();
    this.patient = id;
    this.activeSection = id;
    this.showIntro = false;
    return id;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

}
