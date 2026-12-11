import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import seoManifest from './seo-manifest.json';

export interface SeoRouteEntry {
  path: string;
  title: string;
  description: string;
  section: string;
  type: 'website' | 'article' | 'scholarly' | 'video' | 'faq';
  priority: string;
  changefreq: string;
  summary: string;
  image?: string;
}

const ROUTE_MAP = new Map<string, SeoRouteEntry>(
  (seoManifest.routes as SeoRouteEntry[]).map((entry) => [entry.path, entry])
);

const DEFAULT_ENTRY = ROUTE_MAP.get('/')!;

@Injectable({
  providedIn: 'root'
})
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  private initialized = false;

  init(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;

    this.applyForUrl(this.router.url);

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.applyForUrl(event.urlAfterRedirects);
      });
  }

  applyForUrl(url: string): void {
    const normalizedPath = this.normalizePath(url);
    const entry = ROUTE_MAP.get(normalizedPath) ?? DEFAULT_ENTRY;
    const canonicalUrl =
      entry.path === '/'
        ? `${seoManifest.siteUrl}/`
        : `${seoManifest.siteUrl}${entry.path}`;
    const ogImage = entry.image || seoManifest.defaultImage;
    const ogType = entry.type === 'website' ? 'website' : 'article';

    this.title.setTitle(entry.title);

    this.meta.updateTag({ name: 'description', content: entry.description });
    this.meta.updateTag({ name: 'robots', content: 'index, follow, max-image-preview:large' });

    this.meta.updateTag({ property: 'og:type', content: ogType });
    this.meta.updateTag({ property: 'og:site_name', content: seoManifest.siteName });
    this.meta.updateTag({ property: 'og:title', content: entry.title });
    this.meta.updateTag({ property: 'og:description', content: entry.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: ogImage });

    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: entry.title });
    this.meta.updateTag({ name: 'twitter:description', content: entry.description });
    this.meta.updateTag({ name: 'twitter:image', content: ogImage });

    this.updateCanonicalLink(canonicalUrl);
    this.updateStructuredData(entry, canonicalUrl, ogImage);
  }

  private normalizePath(url: string): string {
    const raw = (url || '/').split('#')[0].split('?')[0].trim();
    if (!raw || raw === '/' || raw === '/introduction' || raw === '/wrongful_convictions') {
      return '/';
    }
    const clean = raw.startsWith('/') ? raw : `/${raw}`;
    return clean.length > 1 && clean.endsWith('/') ? clean.slice(0, -1) : clean;
  }

  private updateCanonicalLink(canonicalUrl: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalUrl);
  }

  private updateStructuredData(entry: SeoRouteEntry, canonicalUrl: string, ogImage: string): void {
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${seoManifest.siteUrl}/#organization`,
        name: seoManifest.siteName,
        url: `${seoManifest.siteUrl}/`,
        logo: {
          '@type': 'ImageObject',
          url: seoManifest.defaultImage
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${seoManifest.siteUrl}/#website`,
        url: `${seoManifest.siteUrl}/`,
        name: seoManifest.siteName,
        publisher: {
          '@id': `${seoManifest.siteUrl}/#organization`
        },
        inLanguage: 'en-US'
      }
    ];

    if (entry.path !== '/') {
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${seoManifest.siteUrl}/`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: entry.title.split('|')[0].trim(),
            item: canonicalUrl
          }
        ]
      });

      const schemaType =
        entry.type === 'scholarly'
          ? 'ScholarlyArticle'
          : entry.type === 'video'
            ? 'WebPage'
            : 'Article';

      graph.push({
        '@type': schemaType,
        '@id': `${canonicalUrl}#main`,
        headline: entry.title,
        description: entry.description,
        url: canonicalUrl,
        image: ogImage,
        inLanguage: 'en-US',
        articleSection: entry.section,
        isPartOf: {
          '@id': `${seoManifest.siteUrl}/#website`
        },
        publisher: {
          '@id': `${seoManifest.siteUrl}/#organization`
        }
      });
    } else {
      graph.push({
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: entry.title,
        description: entry.description,
        isPartOf: {
          '@id': `${seoManifest.siteUrl}/#website`
        },
        inLanguage: 'en-US'
      });
    }

    if (entry.path === '/' || entry.path === '/akathisia' || entry.path === '/scientific-research') {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is SSRI-induced akathisia?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Akathisia is a medication-induced neuropsychiatric movement disorder characterized by extreme inner restlessness, agitation, and distress. Peer-reviewed medical studies and FDA warnings recognize akathisia as a potential adverse effect of SSRI antidepressants associated with suicide and impulsive violence.'
            }
          },
          {
            '@type': 'Question',
            name: 'How does CYP450 DNA testing relate to SSRI adverse reactions?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'CYP450 pharmacogenetic testing identifies genetic variants in liver enzymes such as CYP2C19 and CYP2D6 that metabolize SSRI antidepressants. Patients with diminished metabolizing capacity can accumulate toxic drug levels, significantly increasing the risk of akathisia, mania, psychosis, and other severe adverse reactions.'
            }
          },
          {
            '@type': 'Question',
            name: 'Where does the FDA adverse event data on this site come from?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'All adverse event statistics and detailed case narratives on Wrongful SSRI Convictions are sourced from the U.S. Food and Drug Administration Adverse Event Reporting System (FAERS), official FDA Advisory Committee hearing transcripts (1991–2006), FOIA disclosures, and peer-reviewed medical journals.'
            }
          }
        ]
      });
    }

    const payload = {
      '@context': 'https://schema.org',
      '@graph': graph
    };

    let script = this.document.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo-ld="true"]'
    );
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-ld', 'true');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(payload);
  }
}
