import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { FaersServiceService } from '../faers-service.service';
declare const google: any;

@Component({
  selector: 'app-rob-bonta',
  imports: [CommonModule, RouterLink],
  templateUrl: './rob-bonta.component.html',
  styleUrls: ['./rob-bonta.component.sass']
})
export class RobBontaComponent implements OnInit, AfterViewInit {
  // Set these dates based on the attached AG response and the Milpitas incident
  // Example format: '2021-08-04' for August 4, 2021
  agResponseDateIso: string | null = '2024-01-22';
  milpitasIncidentDateIso: string | null = '2024-12-14';

  timeDeltaText: string | null = null;

  // Violent reactions we will render in consistent order
  violentTerms: string[] = [
    'Homicide',
    'Homicidal Ideation',
    'Aggression',
    'Hostility',
    'Assault',
    'Physical assault',
    'Violent behaviour'
  ];
  // Drugs to include in the per‑drug stats section
  violentDrugs: string[] = [
    'fluoxetine',   // Prozac (SSRI)
    'paroxetine',   // Paxil (SSRI)
    'citalopram',   // Celexa (SSRI)
    'escitalopram', // Lexapro (SSRI)
    'fluvoxamine',  // Luvox (SSRI)
    'sertraline',   // Zoloft (SSRI) — other popular SSRI
    'venlafaxine'   // Effexor (SNRI) — included per request
  ];

  violentSummary: { drug: string, counts: Record<string, number>, total: number }[] = [];
  // Map generic ingredient names to common brand names for display
  brandByGeneric: Record<string, string> = {
    fluoxetine: 'Prozac',
    paroxetine: 'Paxil',
    citalopram: 'Celexa',
    escitalopram: 'Lexapro',
    fluvoxamine: 'Luvox',
    sertraline: 'Zoloft',
    venlafaxine: 'Effexor'
  };

  constructor(public faersService: FaersServiceService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.computeDelta();
    this.loadViolenceCounts();
  }

  ngAfterViewInit(): void {
    this.initGoogleCharts();
  }

  private computeDelta(): void {
    if (!this.agResponseDateIso || !this.milpitasIncidentDateIso) {
      this.timeDeltaText = null;
      return;
    }
    const start = new Date(this.agResponseDateIso);
    const end = new Date(this.milpitasIncidentDateIso);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      this.timeDeltaText = null;
      return;
    }
    const ms = end.getTime() - start.getTime();
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    // Approximate months and years for readability
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    const remDays = days - years * 365 - months * 30;
    const parts: string[] = [];
    if (years > 0) parts.push(`${years} year${years !== 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`);
    parts.push(`${remDays} day${remDays !== 1 ? 's' : ''}`);
    this.timeDeltaText = `${days} days (${parts.join(', ')})`;
  }

  private loadViolenceCounts(): void {
    this.faersService.loadViolenceCountsForDrugs(this.violentDrugs).subscribe({
      next: (arr: Array<{ drug: string, counts: Record<string, number>, total: number }>) => {
        // Keep only the configured violent terms in the given order for display consistency.
        this.violentSummary = arr.map((item: { drug: string, counts: Record<string, number>, total: number }) => {
          const counts: Record<string, number> = {};
          let total = 0;
          this.violentTerms.forEach(t => {
            const count = item.counts?.[t] ?? 0;
            counts[t] = count;
            total += count;
          });
          return { drug: item.drug, counts, total };
        });
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('Failed loading FAERS violent counts', err);
        this.violentSummary = [];
        this.cdr.markForCheck();
      }
    });
  }

  private initGoogleCharts(): void {
    // Load Google Charts loader script if not present
    const existing = document.querySelector('script#googlecharts-loader');
    const ensureLoaded = () => {
      try {
        google.charts.load('current', { packages: ['corechart'] });
        google.charts.setOnLoadCallback(() => this.prepareChartData());
      } catch {
        // if google not ready yet, retry shortly
        setTimeout(ensureLoaded, 200);
      }
    };

    if (!existing) {
      const s = document.createElement('script');
      s.id = 'googlecharts-loader';
      s.src = 'https://www.gstatic.com/charts/loader.js';
      s.async = true;
      s.onload = ensureLoaded;
      document.body.appendChild(s);
    } else {
      ensureLoaded();
    }
  }

  private prepareChartData(): void {
    // Fetch yearly aggregates for violence (sum of violent terms), suicide, and homicide
    const violentTerms = this.violentTerms;
    const drugs = this.violentDrugs;

    const violence$ = this.faersService.getYearlyCountsForTermsSum(violentTerms, drugs);
    const suicide$ = this.faersService.getYearlyCountsForTermAcrossDrugs('Completed Suicide', drugs);
    const homicide$ = this.faersService.getYearlyCountsForTermAcrossDrugs('Homicide', drugs);

    // Combine and draw
    forkJoin([violence$, suicide$, homicide$]).subscribe({
      next: (res: unknown) => {
        const [vMap, sMap, hMap] = res as [Record<string, number>, Record<string, number>, Record<string, number>];
        this.drawChart(vMap, sMap, hMap);
        this.cdr.markForCheck();
      },
      error: (err: any) => console.error('Error loading yearly chart data', err)
    });
  }

  private drawChart(violenceByYear: Record<string, number>, suicideByYear: Record<string, number>, homicideByYear: Record<string, number>): void {
    let years = Array.from(new Set([
      ...Object.keys(violenceByYear),
      ...Object.keys(suicideByYear),
      ...Object.keys(homicideByYear)
    ])).sort();

    // Ensure chart starts at 1987 (initial Prozac approval)
    const START_YEAR = 1987;
    // Pad years to include all years from START_YEAR to max available
    const nowYear = new Date().getFullYear();
    const maxYear = Math.min(Math.max(
      ...years.map(y => parseInt(y, 10)).filter(n => !isNaN(n)),
      START_YEAR
    ), nowYear);
    const paddedYears: string[] = [];
    for (let y = START_YEAR; y <= maxYear; y++) paddedYears.push(String(y));
    years = paddedYears;

    const dataRows: any[] = [['Year', 'Violence', 'Suicide', 'Homicide']];
    years.forEach(y => {
      const yrNum = parseInt(y, 10);
      dataRows.push([
        yrNum,
        violenceByYear[y] || 0,
        suicideByYear[y] || 0,
        homicideByYear[y] || 0
      ]);
    });

    const data = (window as any).google?.visualization?.arrayToDataTable ?
      google.visualization.arrayToDataTable(dataRows) : null;

    const render = () => {
      const el = document.getElementById('ssriChart');
      if (!el) return;
      const chart = new google.visualization.LineChart(el);
      const options = {
        title: `SSRI/SNRI Adverse Events (1987–${nowYear})`,
        // Use straight lines (no smoothing)
        curveType: 'none',
        legend: { position: 'top' },
        height: 420,
        chartArea: { left: 60, right: 20, top: 40, bottom: 40 },
        hAxis: { title: 'Year', viewWindow: { min: START_YEAR, max: nowYear }, format: '0' },
        vAxis: { title: 'Report Count' },
        colors: ['#1f77b4', '#ff7f0e', '#2ca02c']
      };
      const table = google.visualization.arrayToDataTable(dataRows);
      chart.draw(table, options);
    };

    if (typeof (window as any).google === 'undefined' || !(window as any).google.visualization) {
      // wait for charts to load, then render
      const tryRender = () => {
        if ((window as any).google && (window as any).google.visualization) {
          render();
        } else {
          setTimeout(tryRender, 200);
        }
      };
      tryRender();
    } else {
      render();
    }
  }

}
