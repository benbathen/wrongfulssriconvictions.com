import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavigationPanelComponent } from './navigation-panel/navigation-panel.component';
import { Seo } from './seo/seo';

declare let gtag: Function;

const LEGACY_PATIENT_FRAGMENTS: Record<string, string> = {
  joubran: 'elias-joubran',
  clancy: 'shane-clancy',
  wenke: 'laura-wenke',
  carmichael: 'david-carmichael',
  pittman: 'christopher-pittman',
  danysh: 'kurt-danysh',
  demeniuk: 'leslie-demeniuk',
  richardson: 'kevin-richardson',
  ramos: 'jonathan-ramos',
  crespi: 'david-crespi',
  lanza: 'adam-lanza',
  lindsay: 'lindsay-clancy',
  yates: 'andrea-yates',
  jacobs: 'carolyn-jacobs',
  holmes: 'james-holmes',
  hoffman: 'jason-hoffman'
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavigationPanelComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly seo = inject(Seo);

  ngOnInit(): void {
    this.seo.init();
    this.redirectLegacyHashUrl();

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && typeof gtag === 'function') {
        gtag('config', 'G-8YE7QMZHQD', {
          page_path: event.urlAfterRedirects
        });
      }
    });
  }

  /**
   * Preserves old external bookmarks / shared links that used hash routing
   * (e.g. /#/scientific-research or /#/other-patients#richardson) by
   * seamlessly navigating to the clean HTML5 URL.
   */
  private redirectLegacyHashUrl(): void {
    if (typeof window === 'undefined') {
      return;
    }
    const rawHash = window.location.hash || '';
    if (!rawHash.startsWith('#/')) {
      return;
    }

    const withoutPrefix = rawHash.slice(1); // "/other-patients#richardson" or "/scientific-research"
    const [rawPath, subFragment] = withoutPrefix.split('#');
    const cleanPath = (rawPath || '/').split('?')[0].trim();

    if (cleanPath === '/other-patients' && subFragment) {
      const slug = LEGACY_PATIENT_FRAGMENTS[subFragment.toLowerCase()];
      if (slug) {
        this.router.navigate(['/patients', slug], { replaceUrl: true });
        return;
      }
    }

    this.router.navigateByUrl(cleanPath || '/', { replaceUrl: true });
  }
}