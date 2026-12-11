import { ChangeDetectionStrategy, Component, AfterViewInit, ElementRef, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

export interface ChapterLink {
  id: string;
  num: string;
  title: string;
}

export interface LightboxPortrait {
  src: string;
  alt: string;
  caption: string;
}

@Component({
  selector: 'app-ssris-illegal',
  imports: [RouterModule, MatIconModule],
  templateUrl: './ssris-illegal.component.html',
  styleUrls: ['./ssris-illegal.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeLightbox()'
  }
})
export class SsrisIllegalComponent implements AfterViewInit {

  public readonly chapters: ChapterLink[] = [
    { id: 'rise-of-ssris', num: '01', title: 'The Rise of SSRIs' },
    { id: 'placebo-problem', num: '02', title: 'The Placebo Problem' },
    { id: 'harms-in-the-data', num: '03', title: 'Harms in the Data' },
    { id: 'fda-oversight', num: '04', title: 'FDA Crisis of Oversight' },
    { id: 'stories-shattered', num: '05', title: 'Stories of Lives Shattered' },
    { id: 'courts-weigh-in', num: '06', title: 'Courts Weigh In' },
    { id: 'selling-the-cure', num: '07', title: 'Selling the Chemical Cure' },
    { id: 'conclusion-reform', num: '08', title: 'Conclusion & Reform' },
    { id: 'footnotes-sources', num: '09', title: 'Footnotes & Sources' }
  ];

  public readonly lightboxPortrait = signal<LightboxPortrait | null>(null);
  public readonly showAllSources = signal(false);

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    try {
      const anchors: NodeListOf<HTMLAnchorElement> = this.el.nativeElement.querySelectorAll('a');
      anchors.forEach(a => {
        const href = a.getAttribute('href') || '';
        if (href.startsWith('http://') || href.startsWith('https://') || href.endsWith('.pdf')) {
          if (!a.getAttribute('target')) {
            a.setAttribute('target', '_blank');
          }
          a.setAttribute('rel', 'noopener noreferrer');
        }

        const txt = (a.textContent || '').trim();
        if (/^\[\d+\]$/.test(txt) && !a.querySelector('sup.fn-ref')) {
          const sup = document.createElement('sup');
          sup.className = 'fn-ref';
          sup.textContent = txt;
          a.textContent = '';
          a.appendChild(sup);
          a.classList.add('fn-anchor');
        }
      });
    } catch (e) {
      console.error('Footnote superscript transform failed', e);
    }
  }

  scrollToSection(id: string): void {
    const target = this.el.nativeElement.querySelector(`#${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openLightbox(src: string, alt: string, caption: string): void {
    this.lightboxPortrait.set({ src, alt, caption });
  }

  closeLightbox(): void {
    this.lightboxPortrait.set(null);
  }

  toggleSources(): void {
    this.showAllSources.update(v => !v);
  }
}
