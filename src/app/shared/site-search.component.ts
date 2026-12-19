import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { SITE_SEARCH_INDEX, SearchCategory, SearchEntry } from './site-search.index';

interface CategoryTab {
  readonly id: SearchCategory;
  readonly label: string;
}

const CATEGORY_TABS: readonly CategoryTab[] = [
  { id: 'all', label: 'All' },
  { id: 'patients', label: 'Patients' },
  { id: 'litigation', label: 'Litigation' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'fda-science', label: 'FDA & Science' },
  { id: 'documentaries', label: 'Documentaries' }
];

const QUICK_SUGGESTIONS: readonly string[] = [
  'Akathisia',
  'Tardive Dyskinesia',
  'Lexapro',
  'CYP450 DNA',
  'Forest Laboratories',
  'Shane Clancy',
  'Penal Code 422',
  'FDA FAERS'
];

@Component({
  selector: 'app-site-search',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeydown($event)'
  },
  template: `
    @if (open()) {
      <div
        class="ss-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="Search Wrongful SSRI Convictions archive"
        (click)="onBackdropClick($event)">
        <div class="ss-panel" (click)="$event.stopPropagation()">
          <div class="ss-input-row">
            <mat-icon class="ss-search-icon" aria-hidden="true">search</mat-icon>
            <input
              #searchInput
              type="search"
              class="ss-input"
              [value]="query()"
              (input)="onQueryInput($event)"
              placeholder="Search drugs, symptoms, patients, statutes, or filings..."
              aria-label="Search site archive"
              autocomplete="off"
              spellcheck="false" />

            @if (query()) {
              <button
                type="button"
                class="ss-clear-btn"
                aria-label="Clear search"
                (click)="clearQuery()">
                <mat-icon aria-hidden="true">close</mat-icon>
              </button>
            }

            <button
              type="button"
              class="ss-close-btn"
              aria-label="Close search dialog"
              (click)="closeDialog()">
              <span>Esc</span>
            </button>
          </div>

          <div class="ss-tabs" role="tablist" aria-label="Filter search results by category">
            @for (tab of tabs; track tab.id) {
              <button
                type="button"
                role="tab"
                class="ss-tab"
                [class.active]="activeCategory() === tab.id"
                [attr.aria-selected]="activeCategory() === tab.id"
                (click)="setCategory(tab.id)">
                {{ tab.label }}
              </button>
            }
          </div>

          @if (!query().trim()) {
            <div class="ss-suggestions">
              <span class="ss-sug-label">Common lookups:</span>
              <div class="ss-sug-list">
                @for (term of quickSuggestions; track term) {
                  <button type="button" class="ss-sug-btn" (click)="applySuggestion(term)">
                    {{ term }}
                  </button>
                }
              </div>
            </div>
          }

          <div class="ss-results" role="listbox" aria-label="Search results">
            @if (results().length === 0) {
              <div class="ss-empty">
                <mat-icon aria-hidden="true">search_off</mat-icon>
                <p>No archive entries matched &ldquo;{{ query() }}&rdquo;. Try a medication name (Lexapro, Prozac, Citalopram), symptom (Akathisia, Tardive Dyskinesia), or case name.</p>
              </div>
            } @else {
              <div class="ss-count-bar">
                <span class="num">{{ results().length }}</span>
                <span>{{ results().length === 1 ? 'matching archive entry' : 'matching archive entries' }}</span>
              </div>

              @for (item of results(); track item.route; let idx = $index) {
                <button
                  type="button"
                  role="option"
                  class="ss-result-item"
                  [class.highlighted]="idx === activeIndex()"
                  [attr.aria-selected]="idx === activeIndex()"
                  (mouseenter)="activeIndex.set(idx)"
                  (click)="navigateTo(item)">
                  <div class="ss-result-main">
                    <div class="ss-result-meta">
                      <span class="ss-result-cat">{{ item.categoryLabel }}</span>
                      <span class="ss-sep" aria-hidden="true">&middot;</span>
                      <span class="ss-result-path">{{ item.route }}</span>
                    </div>
                    <div class="ss-result-title">{{ item.title }}</div>
                    <div class="ss-result-summary">{{ item.summary }}</div>
                  </div>
                  <mat-icon class="ss-result-arrow" aria-hidden="true">arrow_forward</mat-icon>
                </button>
              }
            }
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: './site-search.component.css',
})
export class SiteSearchComponent {
  private readonly router = inject(Router);

  readonly open = input<boolean>(false);
  readonly closed = output<void>();

  readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly tabs = CATEGORY_TABS;
  readonly quickSuggestions = QUICK_SUGGESTIONS;
  readonly query = signal<string>('');
  readonly activeCategory = signal<SearchCategory>('all');
  readonly activeIndex = signal<number>(0);

  readonly results = computed<readonly SearchEntry[]>(() => {
    const category = this.activeCategory();
    const raw = this.query().trim().toLowerCase();
    const pool =
      category === 'all'
        ? SITE_SEARCH_INDEX
        : SITE_SEARCH_INDEX.filter((item) => item.category === category);

    if (!raw) {
      return pool.slice(0, 14);
    }

    const tokens = raw.split(/\s+/).filter(Boolean);
    const scored: { entry: SearchEntry; score: number }[] = [];

    for (const entry of pool) {
      const titleLower = entry.title.toLowerCase();
      const summaryLower = entry.summary.toLowerCase();
      const keywordsJoined = entry.keywords.join(' ').toLowerCase();
      const routeLower = entry.route.toLowerCase();
      const haystack = `${titleLower} ${summaryLower} ${keywordsJoined} ${routeLower}`;

      if (!tokens.every((t) => haystack.includes(t))) {
        continue;
      }

      let score = 0;
      for (const token of tokens) {
        if (titleLower.startsWith(token)) score += 12;
        else if (titleLower.includes(token)) score += 8;
        if (keywordsJoined.includes(token)) score += 5;
        if (summaryLower.includes(token)) score += 3;
      }
      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.entry);
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.activeIndex.set(0);
        setTimeout(() => {
          this.searchInput()?.nativeElement.focus();
        }, 0);
      }
    });
  }

  onQueryInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.query.set(target.value);
    this.activeIndex.set(0);
  }

  clearQuery(): void {
    this.query.set('');
    this.activeIndex.set(0);
    this.searchInput()?.nativeElement.focus();
  }

  setCategory(category: SearchCategory): void {
    this.activeCategory.set(category);
    this.activeIndex.set(0);
  }

  applySuggestion(term: string): void {
    this.query.set(term);
    this.activeCategory.set('all');
    this.activeIndex.set(0);
    this.searchInput()?.nativeElement.focus();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeDialog();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (!this.open()) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeDialog();
      return;
    }
    const list = this.results();
    if (!list.length) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((i) => (i + 1) % list.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => (i - 1 + list.length) % list.length);
    } else if (event.key === 'Enter') {
      const selected = list[this.activeIndex()];
      if (selected) {
        event.preventDefault();
        this.navigateTo(selected);
      }
    }
  }

  navigateTo(entry: SearchEntry): void {
    this.closeDialog();
    this.router.navigateByUrl(entry.route);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  closeDialog(): void {
    this.closed.emit();
  }
}
