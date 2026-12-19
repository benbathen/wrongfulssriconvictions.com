import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-pdf-reader',
  imports: [MatIconModule, PdfViewerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pr-wrap">
      <div class="pr-header">
        <div class="pr-heading">
          <div class="pr-title-row">
            <mat-icon aria-hidden="true">description</mat-icon>
            <span class="pr-title">{{ title() }}</span>
          </div>
          @if (subtitle()) {
            <p class="pr-subtitle">{{ subtitle() }}</p>
          }
        </div>

        <div class="pr-actions">
          <a
            class="pr-action-btn"
            [href]="safeSrc()"
            target="_blank"
            rel="noopener noreferrer">
            <mat-icon aria-hidden="true">open_in_new</mat-icon>
            <span>Open PDF</span>
          </a>
          <a
            class="pr-action-btn"
            [href]="safeSrc()"
            [attr.download]="fileName()">
            <mat-icon aria-hidden="true">download</mat-icon>
            <span>Download</span>
          </a>
        </div>
      </div>

      <div class="pr-toolbar">
        <div class="pr-tool-group">
          <button
            type="button"
            class="pr-tool-btn"
            aria-label="Previous page"
            [disabled]="currentPage() <= 1 || pdfError()"
            (click)="prevPage()">
            <mat-icon aria-hidden="true">chevron_left</mat-icon>
          </button>
          <span class="pr-page-label num">Page {{ currentPage() }} of {{ totalPages() }}</span>
          <button
            type="button"
            class="pr-tool-btn"
            aria-label="Next page"
            [disabled]="currentPage() >= totalPages() || pdfError()"
            (click)="nextPage()">
            <mat-icon aria-hidden="true">chevron_right</mat-icon>
          </button>
        </div>

        <div class="pr-tool-group">
          <button
            type="button"
            class="pr-tool-btn"
            aria-label="Zoom out"
            [disabled]="zoom() <= 0.6 || pdfError()"
            (click)="zoomOut()">
            <mat-icon aria-hidden="true">remove</mat-icon>
          </button>
          <button
            type="button"
            class="pr-zoom-btn num"
            aria-label="Reset zoom to 100 percent"
            [disabled]="pdfError()"
            (click)="resetZoom()">
            {{ zoomPercent() }}%
          </button>
          <button
            type="button"
            class="pr-tool-btn"
            aria-label="Zoom in"
            [disabled]="zoom() >= 1.75 || pdfError()"
            (click)="zoomIn()">
            <mat-icon aria-hidden="true">add</mat-icon>
          </button>
        </div>
      </div>

      <div class="pr-stage">
        @if (pdfLoading() && !pdfError()) {
          <div class="pr-status" role="status">
            <mat-icon class="pr-spin" aria-hidden="true">autorenew</mat-icon>
            <span>Loading {{ title() }}...</span>
          </div>
        }

        @if (pdfError()) {
          <div class="pr-status" role="alert">
            <mat-icon aria-hidden="true">description</mat-icon>
            <p>
              This PDF document is either unavailable in the inline viewer or archived externally.
              You can try opening it directly below.
            </p>
            <a
              class="pr-action-btn"
              [href]="safeSrc()"
              target="_blank"
              rel="noopener noreferrer">
              <mat-icon aria-hidden="true">open_in_new</mat-icon>
              <span>Open PDF Directly</span>
            </a>
          </div>
        } @else {
          <pdf-viewer
            class="pr-viewer"
            [src]="safeSrc()"
            [page]="currentPage()"
            [zoom]="zoom()"
            [original-size]="false"
            [fit-to-page]="true"
            [show-all]="false"
            [render-text]="true"
            [autoresize]="true"
            (after-load-complete)="onPdfLoaded($event)"
            (error)="onPdfError()"
            (pageChange)="onPageChange($event)">
          </pdf-viewer>
        }
      </div>
    </div>
  `,
  styleUrl: './pdf-reader.component.css',
})
export class PdfReaderComponent {
  readonly src = input.required<string>();
  readonly title = input<string>('Document Exhibit');
  readonly subtitle = input<string>('');

  readonly currentPage = signal<number>(1);
  readonly totalPages = signal<number>(1);
  readonly zoom = signal<number>(1);
  readonly pdfLoading = signal<boolean>(true);
  readonly pdfError = signal<boolean>(false);

  readonly safeSrc = computed(() => {
    const raw = this.src().trim();
    const normalized = raw.startsWith('/') || raw.startsWith('http') ? raw : `/${raw}`;
    return encodeURI(normalized);
  });

  readonly fileName = computed(() => {
    const parts = this.src().split('/');
    return parts[parts.length - 1] || 'document.pdf';
  });

  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));

  onPdfLoaded(pdf: { numPages: number }): void {
    this.totalPages.set(pdf.numPages || 1);
    this.pdfLoading.set(false);
    this.pdfError.set(false);
  }

  onPdfError(): void {
    this.pdfLoading.set(false);
    this.pdfError.set(true);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((p) => p - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((p) => p + 1);
    }
  }

  zoomOut(): void {
    this.zoom.update((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))));
  }

  zoomIn(): void {
    this.zoom.update((z) => Math.min(1.75, Number((z + 0.15).toFixed(2))));
  }

  resetZoom(): void {
    this.zoom.set(1);
  }
}
