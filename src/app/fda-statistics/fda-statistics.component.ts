import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FaersServiceService } from '../faers-service.service';
declare const google: any;


@Component({
  selector: 'app-fda-statistics',
  templateUrl: './fda-statistics.component.html',
  styleUrls: ['./fda-statistics.component.sass']
})
export class FdaStatisticsComponent implements OnInit, AfterViewInit {



  // Reuse terms and drugs consistent with Rob Bonta page
  violentTerms: string[] = [
    'Homicide',
    'Homicidal Ideation',
    'Aggression',
    'Hostility',
    'Assault',
    'Physical assault',
    'Violent behaviour'
  ];
  violentDrugs: string[] = [
    'fluoxetine',
    'paroxetine',
    'citalopram',
    'escitalopram',
    'fluvoxamine',
    'sertraline',
    'venlafaxine'
  ];

  constructor(public service: FaersServiceService) {

  }

  ngOnInit(): void {

  }

  ngAfterViewInit(): void {
    this.initGoogleCharts();
  }

  private initGoogleCharts(): void {
    const existing = document.querySelector('script#googlecharts-loader');
    const ensureLoaded = () => {
      try {
        google.charts.load('current', { packages: ['corechart'] });
        google.charts.setOnLoadCallback(() => this.prepareChartData());
      } catch {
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
    const violence$ = this.service.getYearlyCountsForTermsSum(this.violentTerms, this.violentDrugs);
    const suicide$ = this.service.getYearlyCountsForTermAcrossDrugs('Completed Suicide', this.violentDrugs);
    const homicide$ = this.service.getYearlyCountsForTermAcrossDrugs('Homicide', this.violentDrugs);

    import('rxjs').then(rx => {
      const { forkJoin } = rx;
      forkJoin([
        violence$, suicide$, homicide$,
        this.service.getViolenceAndSuicideCountsByDrug(this.violentDrugs),
        this.loadDailyViolenceByDrug()
      ]).subscribe({
        next: ([violenceByYear, suicideByYear, homicideByYear, totalsByDrug, dailyByDrug]) => {
          this.drawBarChart(totalsByDrug as Array<{ drug: string, violence: number, suicide: number }>);
          this.drawChart(violenceByYear as Record<string, number>, suicideByYear as Record<string, number>, homicideByYear as Record<string, number>);
          this.drawScatterChartByDrug(dailyByDrug as Array<{ drug: string, points: Array<{ date: Date, count: number }> }>);
        },
        error: (err) => console.error('Error loading yearly chart data', err)
      });
    });
  }

  private drawChart(violenceByYear: Record<string, number>, suicideByYear: Record<string, number>, homicideByYear: Record<string, number>): void {
    let years = Array.from(new Set([
      ...Object.keys(violenceByYear),
      ...Object.keys(suicideByYear),
      ...Object.keys(homicideByYear)
    ])).sort();

    const START_YEAR = 1987;
    const nowYear = new Date().getFullYear();
    const maxYear = Math.min(Math.max(
      ...years.map(y => parseInt(y, 10)).filter(n => !isNaN(n)),
      START_YEAR
    ), nowYear);
    const paddedYears: string[] = [];
    for (let y = START_YEAR; y <= maxYear; y++) paddedYears.push(String(y));
    years = paddedYears;

    const dataRows: any[] = [['Year', 'Violence', 'Suicide', 'Homicide']];
    years.forEach(year => {
      const yrNum = parseInt(year, 10);
      dataRows.push([
        yrNum,
        violenceByYear[year] || 0,
        suicideByYear[year] || 0,
        homicideByYear[year] || 0
      ]);
    });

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

  private drawBarChart(byDrug: Array<{ drug: string, violence: number, suicide: number }>): void {
    const header = ['Drug (Generic + Brand)', 'Violence (sum)', 'Suicide (completed + ideation)'];
    const rows = byDrug.map(d => [this.labelWithBrand(d.drug), d.violence, d.suicide]);
    const data = [header, ...rows];

    const render = () => {
      const el = document.getElementById('ssriBarChart');
      if (!el) return;
      const chart = new google.visualization.BarChart(el);
      const options = {
        title: 'Violence and Suicide Reports by Drug',
        legend: { position: 'top', textStyle: { fontSize: 11 } },
        height: 420,
        chartArea: { left: 140, right: 20, top: 40, bottom: 40 },
        hAxis: { title: 'Report Count', textStyle: { fontSize: 11 }, titleTextStyle: { fontSize: 12 } },
        vAxis: { title: 'Antidepressant (Generic + Brand)', textStyle: { fontSize: 11 } },
        colors: ['#1f77b4', '#ff7f0e']
      };
      const table = google.visualization.arrayToDataTable(data);
      chart.draw(table, options);
    };

    if (typeof (window as any).google === 'undefined' || !(window as any).google.visualization) {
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

  private capitalize(s: string): string {
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  labelWithBrand(generic: string): string {
    const genericName = this.capitalize(generic);
    const brand = this.service.brandByGeneric && this.service.brandByGeneric[generic] ? this.service.brandByGeneric[generic] : '';
    return brand ? `${genericName} (${brand})` : genericName;
  }

  // Build daily points per drug for scatter (sum of violent terms per date)
  private loadDailyViolenceByDrug(): Promise<Array<{ drug: string, points: Array<{ date: Date, count: number }> }>> {
    const START_YEAR = 1987;
    const buildPoints = (map: Record<string, number>) => {
      const pts: Array<{ date: Date, count: number }> = [];
      Object.keys(map).forEach(dateStr => {
        // dateStr is YYYYMMDD
        const y = parseInt(dateStr.substring(0, 4), 10);
        const m = parseInt(dateStr.substring(4, 6), 10) - 1;
        const d = parseInt(dateStr.substring(6, 8), 10);
        if (!isNaN(y) && y >= START_YEAR && !isNaN(m) && !isNaN(d)) {
          pts.push({ date: new Date(y, m, d), count: map[dateStr] || 0 });
        }
      });
      return pts;
    };

    return import('rxjs').then(rx => {
      const { forkJoin } = rx;
      const streams = this.violentDrugs.map(drug => this.service.getDailyCountsSumForTerms(drug, this.violentTerms));
      return new Promise<Array<{ drug: string, points: Array<{ date: Date, count: number }> }>>((resolve) => {
        forkJoin(streams).subscribe({
          next: (arr) => {
            const out = this.violentDrugs.map((drug, idx) => ({ drug, points: buildPoints(arr[idx] as Record<string, number>) }));
            resolve(out);
          },
          error: () => resolve([])
        });
      });
    });
  }

  private drawScatterChartByDrug(series: Array<{ drug: string, points: Array<{ date: Date, count: number }> }>): void {
    const header = ['Date', ...series.map(s => this.labelWithBrand(s.drug))];
    // Build a map of date -> array of counts per series index
    const dateMap = new Map<number, number[]>();
    series.forEach((s, idx) => {
      s.points.forEach(p => {
        const key = p.date.getTime();
        const row = dateMap.get(key) || new Array(series.length).fill(0);
        row[idx] = (row[idx] || 0) + (p.count || 0);
        dateMap.set(key, row);
      });
    });
    const sortedDates = Array.from(dateMap.keys()).sort((a,b) => a-b);
    const rows: any[] = sortedDates.map(ms => {
      const d = new Date(ms);
      const counts = dateMap.get(ms) || new Array(series.length).fill(0);
      return [d, ...counts];
    });
    const data = [header, ...rows];

    const render = () => {
      const el = document.getElementById('ssriScatterChart');
      if (!el) return;
      const chart = new google.visualization.ScatterChart(el);
      const nowYear = new Date().getFullYear();
      const options = {
        title: 'Daily Violent Adverse Events by Drug',
        legend: { position: 'top', textStyle: { fontSize: 11 } },
        height: 420,
        chartArea: { left: 60, right: 20, top: 40, bottom: 40 },
        hAxis: { title: 'Date', viewWindowMode: 'explicit', viewWindow: { min: new Date(1987, 0, 1), max: new Date(nowYear, 11, 31) } },
        vAxis: { title: 'Report Count per Day' },
        pointSize: 1,
        dataOpacity: 0.8,
        pointShape: 'circle'
      };
      const table = google.visualization.arrayToDataTable(data);
      chart.draw(table, options);
    };

    if (typeof (window as any).google === 'undefined' || !(window as any).google.visualization) {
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
