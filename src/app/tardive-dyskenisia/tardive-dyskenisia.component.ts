import { ChangeDetectorRef, Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FaersServiceService } from '../faers-service.service';

@Component({
  selector: 'app-tardive-dyskenisia',
  imports: [CommonModule],
  templateUrl: './tardive-dyskenisia.component.html',
  styleUrls: ['./tardive-dyskenisia.component.sass']
})
export class TardiveDyskenisiaComponent implements OnInit, AfterViewInit {
  austedoTD: number | null = null;
  ingrezzaTD: number | null = null;
  austedoTop: Array<{ term: string, count: number }> = [];
  ingrezzaTop: Array<{ term: string, count: number }> = [];
  hasThousands: boolean = false;

  constructor(private faers: FaersServiceService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.faers.getTdCountsForVmatInhibitors().subscribe({
      next: (rows) => {
        rows.forEach(r => {
          if (r.brand === 'Austedo') this.austedoTD = r.count;
          if (r.brand === 'Ingrezza') this.ingrezzaTD = r.count;
        });
        const a = this.austedoTD ?? 0;
        const i = this.ingrezzaTD ?? 0;
        this.hasThousands = (a >= 1000) || (i >= 1000) || (a + i >= 1000);
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Failed to load TD counts for VMAT inhibitors', err)
    });

    // Load top reactions for each VMAT inhibitor
    this.faers.getTopReactionsForDrug('deutetrabenazine', 12).subscribe({
      next: (arr) => {
        this.austedoTop = arr;
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Failed to load top reactions for Austedo', err)
    });
    this.faers.getTopReactionsForDrug('valbenazine', 12).subscribe({
      next: (arr) => {
        this.ingrezzaTop = arr;
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Failed to load top reactions for Ingrezza', err)
    });
  }

  ngAfterViewInit(): void {
    // Ensure all videos are muted and volume is set to 0
    const videos = document.querySelectorAll('video');
    videos.forEach((video: HTMLVideoElement) => {
      video.muted = true;
      video.volume = 0;
      
      // Prevent users from unmuting
      video.addEventListener('volumechange', () => {
        if (!video.muted || video.volume !== 0) {
          video.muted = true;
          video.volume = 0;
        }
      });
    });
  }

}
