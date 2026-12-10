import { Component, OnInit } from '@angular/core';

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

  constructor() { }

  ngOnInit(): void {
    this.pageUrl = window.location.href;
    this.shareText = document.title || this.shareText;
    this.facebookShareUrl = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(this.pageUrl);
    this.twitterShareUrl = 'https://twitter.com/intent/tweet?url=' + encodeURIComponent(this.pageUrl) + '&text=' + encodeURIComponent(this.shareText);
    this.linkedInShareUrl = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(this.pageUrl);
    this.mailtoShare = 'mailto:?subject=' + encodeURIComponent(this.shareText) + '&body=' + encodeURIComponent(this.pageUrl);
  }

  copyLink(): void {
    if (navigator && (navigator as any).clipboard && (navigator as any).clipboard.writeText) {
      (navigator as any).clipboard.writeText(this.pageUrl).then(() => {
        this.copied = true;
        setTimeout(() => (this.copied = false), 1800);
      }).catch(() => {
        alert('Could not copy link to clipboard.');
      });
    } else {
      // fallback
      try {
        const dummy = document.createElement('input');
        document.body.appendChild(dummy);
        dummy.value = this.pageUrl;
        dummy.select();
        document.execCommand('copy');
        document.body.removeChild(dummy);
        this.copied = true;
        setTimeout(() => (this.copied = false), 1800);
      } catch (e) {
        alert('Copy not supported in this browser.');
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
