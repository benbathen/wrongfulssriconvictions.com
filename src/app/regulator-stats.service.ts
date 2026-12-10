import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RegulatorSource {
  total: number | null;
  url: string;
}

export interface RegulatorCountsRecord {
  EMA: RegulatorSource;
  EudraVigilance: RegulatorSource;
  VigiAccess: RegulatorSource;
}

@Injectable({ providedIn: 'root' })
export class RegulatorStatsService {
  constructor(private http: HttpClient) {}

  loadCounts(): Observable<Record<string, RegulatorCountsRecord>> {
    return this.http.get<Record<string, RegulatorCountsRecord>>('/assets/regulator-counts.json');
  }
}
