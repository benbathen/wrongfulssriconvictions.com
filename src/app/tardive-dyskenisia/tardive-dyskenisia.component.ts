import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { FaersServiceService } from '../faers-service.service';

export interface ReactionRow {
  term: string;
  count: number;
}

export interface VideoClip {
  id: string;
  src: string;
  patient: string;
  caption: string;
}

export interface TdSectionAnchor {
  id: string;
  label: string;
  icon: string;
}

const VIDEO_HIGHLIGHTS: VideoClip[] = [
  {
    id: 'kaitlynn-webb',
    src: '/assets/videos/Kaitlyn_Webb/Kaitlyn_Web.mp4',
    patient: 'Kaitlynn Webb',
    caption: 'Involuntary movements following psychiatric medication exposure'
  },
  {
    id: 'benjamin-bathen',
    src: '/assets/videos/Bathen_Tardive_Dyskinesia.mp4',
    patient: 'Benjamin Bathen',
    caption: 'Persistent tardive dyskinesia & bruxism following escitalopram (Lexapro)'
  },
  {
    id: 'joey-marino-1',
    src: '/assets/videos/Joey_Marino/Joey_Marino_01.mp4',
    patient: 'Joey Marino — Clip 1',
    caption: 'Severe tardive dyskinesia & dystonia following Seroquel (quetiapine)'
  },
  {
    id: 'joey-marino-2',
    src: '/assets/videos/Joey_Marino/Joey_Marino_03.mp4',
    patient: 'Joey Marino — Clip 2',
    caption: 'Documented involuntary motor symptoms shared to warn patients'
  },
  {
    id: 'joey-marino-3',
    src: '/assets/videos/Joey_Marino/Joey_Marino_02.mp4',
    patient: 'Joey Marino — Clip 3',
    caption: 'Daily neurological impact of iatrogenic movement injury'
  }
];

@Component({
  selector: 'app-tardive-dyskenisia',
  imports: [DecimalPipe, MatIconModule, RouterLink],
  templateUrl: './tardive-dyskenisia.component.html',
  styleUrls: ['./tardive-dyskenisia.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TardiveDyskenisiaComponent implements OnInit, AfterViewInit {
  private readonly faers = inject(FaersServiceService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  readonly videoHighlights = VIDEO_HIGHLIGHTS;

  readonly sections: TdSectionAnchor[] = [
    { id: 'td-videos', label: 'Patient Videos', icon: 'videocam' },
    { id: 'td-faers', label: 'FDA FAERS Data', icon: 'analytics' },
    { id: 'td-overview', label: 'Clinical Overview', icon: 'medical_information' },
    { id: 'td-accounts', label: 'Patient Accounts', icon: 'people' },
    { id: 'td-references', label: 'References', icon: 'menu_book' }
  ];

  readonly austedoTD = signal<number | null>(null);
  readonly ingrezzaTD = signal<number | null>(null);
  readonly austedoTop = signal<ReactionRow[]>([]);
  readonly ingrezzaTop = signal<ReactionRow[]>([]);
  readonly loadingCounts = signal(true);
  readonly loadingReactions = signal(true);

  readonly combinedTD = computed<number | null>(() => {
    const a = this.austedoTD();
    const i = this.ingrezzaTD();
    if (a === null && i === null) {
      return null;
    }
    return (a ?? 0) + (i ?? 0);
  });

  readonly hasThousands = computed<boolean>(() => {
    const a = this.austedoTD() ?? 0;
    const i = this.ingrezzaTD() ?? 0;
    return a >= 1000 || i >= 1000 || a + i >= 1000;
  });

  readonly austedoMax = computed<number>(() => {
    const list = this.austedoTop();
    return list.length ? Math.max(...list.map((r) => r.count), 1) : 1;
  });

  readonly ingrezzaMax = computed<number>(() => {
    const list = this.ingrezzaTop();
    return list.length ? Math.max(...list.map((r) => r.count), 1) : 1;
  });

  ngOnInit(): void {
    this.faers.getTdCountsForVmatInhibitors().subscribe({
      next: (rows) => {
        rows.forEach((r) => {
          if (r.brand === 'Austedo') this.austedoTD.set(r.count);
          if (r.brand === 'Ingrezza') this.ingrezzaTD.set(r.count);
        });
        this.loadingCounts.set(false);
      },
      error: (err) => {
        console.error('Failed to load TD counts for VMAT inhibitors', err);
        this.loadingCounts.set(false);
      }
    });

    let completed = 0;
    const markDone = () => {
      completed += 1;
      if (completed >= 2) {
        this.loadingReactions.set(false);
      }
    };

    this.faers.getTopReactionsForDrug('deutetrabenazine', 12).subscribe({
      next: (arr) => {
        this.austedoTop.set(arr);
        markDone();
      },
      error: (err) => {
        console.error('Failed to load top reactions for Austedo', err);
        markDone();
      }
    });

    this.faers.getTopReactionsForDrug('valbenazine', 12).subscribe({
      next: (arr) => {
        this.ingrezzaTop.set(arr);
        markDone();
      },
      error: (err) => {
        console.error('Failed to load top reactions for Ingrezza', err);
        markDone();
      }
    });
  }

  ngAfterViewInit(): void {
    const root = this.hostRef.nativeElement;
    if (!root || typeof root.querySelectorAll !== 'function') {
      return;
    }

    const videos = root.querySelectorAll('video');
    videos.forEach((video: HTMLVideoElement) => {
      video.muted = true;
      video.volume = 0;

      video.addEventListener('volumechange', () => {
        if (!video.muted || video.volume !== 0) {
          video.muted = true;
          video.volume = 0;
        }
      });
    });
  }

  barPercent(count: number, max: number): number {
    if (!max || max <= 0) {
      return 0;
    }
    return Math.max(4, Math.min(100, Math.round((count / max) * 100)));
  }

  scrollTo(sectionId: string): void {
    if (typeof document === 'undefined') {
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
