import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FaersServiceService } from '../faers-service.service';
import { RegulatorStatsService, RegulatorCountsRecord } from '../regulator-stats.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-marci-webber',
  imports: [CommonModule, RouterLink],
  templateUrl: './marci-webber.component.html',
  styleUrls: ['./marci-webber.component.sass']
})
export class MarciWebberComponent implements OnInit {
  violentSummary$: Observable<{ drug: string, counts: Record<string, number>, total: number }[]>;
  violentTerms: string[];
  violentTermsList: string = '';
  // Map brand → generic for openFDA text search
  drugsBrandToGeneric: Record<string, string> = {
    'Zyprexa': 'olanzapine',
    'Lexapro': 'escitalopram',
    'Wellbutrin': 'bupropion',
    'Neurontin': 'gabapentin',
    'Ambien': 'zolpidem',
    'Seroquel': 'quetiapine'
  };

  regulatorCounts$: Observable<Record<string, RegulatorCountsRecord>>;

  constructor(private faers: FaersServiceService, private regulators: RegulatorStatsService) {
    this.violentTerms = this.faers.violentReactionTerms;
    this.violentTermsList = this.violentTerms.join(', ');
    const genericList = Object.keys(this.drugsBrandToGeneric)
      .map(brand => this.drugsBrandToGeneric[brand]);
    this.violentSummary$ = this.faers.loadViolenceCountsForDrugs(genericList);
    this.regulatorCounts$ = this.regulators.loadCounts();
  }

  ngOnInit(): void {}

  getBrandForGeneric(generic: string): string {
    for (const [brand, gen] of Object.entries(this.drugsBrandToGeneric)) {
      if (gen.toLowerCase() === (generic || '').toLowerCase()) return brand;
    }
    return generic;
  }

  toTitle(value: string): string {
    if (!value) return '';
    return value.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  }
}
