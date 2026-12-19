import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

export interface ExhibitItem {
  src: string;
  alt: string;
  label: string;
  caption: string;
}

export interface SectionAnchor {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-judicial-misconduct',
  imports: [MatIconModule, RouterLink],
  templateUrl: './judicial-misconduct.component.html',
  styleUrls: ['./judicial-misconduct.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeLightbox()'
  }
})
export class JudicialMisconductComponent implements OnInit {
  readonly sections: SectionAnchor[] = [
    { id: 'jm-trial-record', label: 'Trial Record', icon: 'gavel' },
    { id: 'jm-perjury', label: 'Perjury Table', icon: 'fact_check' },
    { id: 'jm-napue', label: 'Napue / Brady / Giglio', icon: 'balance' },
    { id: 'jm-clinical', label: 'Clinical & FDA Evidence', icon: 'medical_information' },
    { id: 'jm-giglio', label: 'Giglio Violations', icon: 'receipt_long' },
    { id: 'jm-footnotes', label: 'Footnotes', icon: 'menu_book' }
  ];

  readonly copied = signal(false);
  readonly activeExhibit = signal<ExhibitItem | null>(null);

  readonly pageUrl = signal('https://www.wrongfulssriconvictions.com/judicial-misconduct');
  readonly shareText = signal('Judicial Misconduct — Wrongful SSRI Convictions');
  readonly facebookShareUrl = signal('');
  readonly twitterShareUrl = signal('');
  readonly linkedInShareUrl = signal('');
  readonly mailtoShare = signal('');

  ngOnInit(): void {
    const url = typeof window !== 'undefined' ? window.location.href : this.pageUrl();
    const title = typeof document !== 'undefined' && document.title ? document.title : this.shareText();

    this.pageUrl.set(url);
    this.shareText.set(title);
    this.facebookShareUrl.set(
      'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)
    );
    this.twitterShareUrl.set(
      'https://twitter.com/intent/tweet?url=' +
        encodeURIComponent(url) +
        '&text=' +
        encodeURIComponent(title)
    );
    this.linkedInShareUrl.set(
      'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)
    );
    this.mailtoShare.set(
      'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(url)
    );
  }

  scrollTo(sectionId: string): void {
    if (typeof document === 'undefined') {
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  openLightbox(src: string, alt: string, label: string, caption: string): void {
    this.activeExhibit.set({ src, alt, label, caption });
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closeLightbox(): void {
    if (!this.activeExhibit()) {
      return;
    }
    this.activeExhibit.set(null);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  copyLink(): void {
    if (typeof window === 'undefined') {
      return;
    }
    const url = this.pageUrl();
    const markCopied = () => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    };

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(markCopied).catch(() => {
        this.fallbackCopy(url, markCopied);
      });
    } else {
      this.fallbackCopy(url, markCopied);
    }
  }

  private fallbackCopy(url: string, onSuccess: () => void): void {
    if (typeof document === 'undefined') {
      return;
    }
    try {
      const dummy = document.createElement('input');
      document.body.appendChild(dummy);
      dummy.value = url;
      dummy.select();
      document.execCommand('copy');
      document.body.removeChild(dummy);
      onSuccess();
    } catch {
      // Clipboard unavailable in restricted browser contexts
    }
  }
}
