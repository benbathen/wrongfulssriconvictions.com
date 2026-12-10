import { ChangeDetectorRef, Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-judicial-misconduct',
  templateUrl: './judicial-misconduct.component.html',
  styleUrls: ['./judicial-misconduct.component.sass']
})
export class JudicialMisconductComponent implements OnInit {
  pageUrl = '';
  shareText = 'Judicial Misconduct — Wrongful SSRIs Convictions';
  facebookShareUrl = '';
  twitterShareUrl = '';
  linkedInShareUrl = '';
  mailtoShare = '';
  copied = false;

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.pageUrl = window.location.href;
    this.shareText = document.title || this.shareText;
    this.facebookShareUrl = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(this.pageUrl);
    this.twitterShareUrl = 'https://twitter.com/intent/tweet?url=' + encodeURIComponent(this.pageUrl) + '&text=' + encodeURIComponent(this.shareText);
    this.linkedInShareUrl = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(this.pageUrl);
    this.mailtoShare = 'mailto:?subject=' + encodeURIComponent(this.shareText) + '&body=' + encodeURIComponent(this.pageUrl);
  }

  copyLink(): void {
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(this.pageUrl).then(() => {
        this.copied = true;
        this.cdr.markForCheck();
        setTimeout(() => {
          this.copied = false;
          this.cdr.markForCheck();
        }, 1800);
      }).catch(() => {
        console.warn('Could not copy link to clipboard.');
      });
    } else {
      try {
        const dummy = document.createElement('input');
        document.body.appendChild(dummy);
        dummy.value = this.pageUrl;
        dummy.select();
        document.execCommand('copy');
        document.body.removeChild(dummy);
        this.copied = true;
        this.cdr.markForCheck();
        setTimeout(() => {
          this.copied = false;
          this.cdr.markForCheck();
        }, 1800);
      } catch {
        console.warn('Copy not supported in this browser.');
      }
    }
  }

  scrollTo(section: string): void {
    const element = document.getElementById(section);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

}
