import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../environments/environment';
import { Observable, of, from, forkJoin, throwError, timer } from 'rxjs';
import { map, catchError, tap, mergeMap, retry, shareReplay, finalize } from 'rxjs/operators';


export interface FaersResponseObject {
  meta: FaersMetaObject,
  results: FaersResultObject[],
}

export interface FaersMetaObject {
  disclaimer: string,
  terms: string,
  license: string,
  last_updated: string,
  results: {
    skip: number,
    limit: number,
    total: number
  }
}

export interface FaersResultObject {
  companynumb: string,
  duplicate: number,
  fulfillexpeditecriteria: number,
  occurcountry: string,
  patient: FaersPatientObject,
  primarysource: { reportercountry: string, qualification: number }
  primarysourcecountry: string
  receiptdate: string
  receiptdateformat: string
  receivedate: string
  receivedateformat: number
  receiver: { receivertype: number, receiverorganization: string }
  reportduplicate: { duplicatesource: string, duplicatenumb: string }
  reporttype: number
  safetyreportid: number
  safetyreportversion: number
  sender: { sendertype: number, senderorganization: string }
  serious: number
  seriousnessother: number
  transmissiondate: string
  transmissiondateformat: number
}

export interface FaersPatientObject {
  patientagegroup: number,
  patientsex: number,
  reaction: FaersReactionObject[],
  drug: FaersDrugObject[],
  summary: string
}

export interface FaersReactionObject {
  reactionmeddrapt: string
}

export interface FaersDrugObject {
  drugcharacterization: number,
  medicinalproduct: string,
  drugbatchnumb: number,
  drugauthorizationnumb: number,
  drugseparatedosagenumb: number,
  drugintervaldosageunitnumb: number,
  drugintervaldosagedefinition: string,
  drugdosagetext: string,
  drugdosageform: string,
  drugadministrationroute: string,
  drugindication: string,
  drugstartdateformat: number,
  drugstartdate: string
  actiondrug: number,
  activesubstance: {
    activesubstancename: string
  },
  openfda: FaersOpenFdaObject,
}

export interface FaersOpenFdaObject {
  application_number: string[],
  brand_name: string[],
  generic_name: string[],
  manufacturer_name: string[],
  product_ndc: string[],
  product_type: string[],
  route: string[],
  substance_name: string[],
  spl_id: string[],
  spl_set_id: string[],
  package_ndc: string[],
  unii: string[]
}

const OPEN_FDA_ENDPOINT = 'https://api.fda.gov/drug/event.json';
const LEXAPRO_STORAGE_KEY = 'wsc_faers_lexapro_stats_v2';
const LEXAPRO_STORAGE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

@Injectable({
  providedIn: 'root'
})
export class FaersServiceService {

  drugs = ['escitalopram', 'fluoxetine'];
  response: any;
  results: any;
  searchTerms: string[];

  // Reactive signals for zoneless change detection
  public readonly statsSignal = signal<ReadonlyMap<string, number>>(new Map());
  public readonly loadingSignal = signal<boolean>(false);
  public readonly progressSignal = signal<number>(0);
  public readonly errorSignal = signal<string | null>(null);

  public get stats(): ReadonlyMap<string, number> {
    return this.statsSignal();
  }

  public get loading(): boolean {
    return this.loadingSignal();
  }
  public set loading(value: boolean) {
    this.loadingSignal.set(value);
  }

  public get progress(): number {
    return this.progressSignal();
  }
  public set progress(value: number) {
    this.progressSignal.set(value);
  }

  public prozacSuicideCount: number = 0;
  public cell = false;
  width: number = 880;
  height: number = (this.width / 3) * 2;

  // Violent reaction MedDRA PTs we will aggregate per drug
  public violentReactionTerms: string[] = [
    'Homicide',
    'Homicidal Ideation',
    'Aggression',
    'Hostility',
    'Assault',
    'Physical assault',
    'Violent behaviour'
  ];
  // Synonyms mapping: UI terms -> verified MedDRA preferred terms in openFDA FAERS
  private reactionSynonyms: Record<string, string[]> = {
    'Violent behavior': ['Violence-related symptom', 'Violent behaviour'],
    'Inappropriate sexual behavior': ['Sexually inappropriate behaviour', 'Inappropriate sexual behaviour'],
    'Gun shot wound': ['Gunshot wound'],
    'Tardive dyskinesia': ['Tardive dyskinesia'],
    'Physical assault': ['Physical assault'],
  };
  // Results: per-drug per-term counts and totals
  public violentCountsByDrug = new Map<string, Record<string, number>>();
  public violentTotalsByDrug = new Map<string, number>();

  private ssriSnriDrugs: string[] = [
    'fluoxetine','paroxetine','citalopram','escitalopram','fluvoxamine','sertraline','venlafaxine','duloxetine'
  ];

  // Generic -> Brand mapping for labeling in charts and lists
  public brandByGeneric: Record<string, string> = {
    'fluoxetine': 'Prozac',
    'paroxetine': 'Paxil',
    'citalopram': 'Celexa',
    'escitalopram': 'Lexapro',
    'fluvoxamine': 'Luvox',
    'sertraline': 'Zoloft',
    'venlafaxine': 'Effexor',
    'duloxetine': 'Cymbalta'
  };

  private inFlightCounts = new Map<string, Observable<{ term: string, count: number }[]>>();
  private isRefreshingLexapro = false;

  constructor(private httpClient: HttpClient) {
    this.searchTerms = [
      'Homicide', 'Homicidal ideation', 'Suicidal ideation', 'Completed suicide',
      'Akathisia', 'Death', 'Gun shot wound', 'Acute psychosis', 'Aggression',
      'Hostility', 'Assault', 'Physical assault', 'Violent behavior',
      'Tardive dyskinesia', 'Confusional state', 'Intentional self-injury',
      'Memory impairment', 'Screaming', 'Disorientation',
      'Inappropriate sexual behavior', 'Legal problem', 'Imprisonment'
    ];
    this.searchTerms.sort();

    // Hydrate from recent browser cache so numbers appear immediately while fresh counts load
    this.hydrateLexaproCache();
    this.refreshLexaproCounts(false);

    if (typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|mobile|CriOS/i.test(navigator.userAgent)) {
      this.cell = true;
    }

    if (typeof screen !== 'undefined') {
      this.width = screen.width;
      this.height = (this.width / 4) * 3;
    }
  }

  /**
   * Case-insensitive reactive stat lookup backed by `statsSignal`.
   */
  public getStat(term: string): number | undefined {
    const current = this.statsSignal();
    const direct = current.get(term);
    if (direct !== undefined) {
      return direct;
    }
    const normalized = term.trim().toLowerCase();
    for (const [key, value] of current.entries()) {
      if (key.trim().toLowerCase() === normalized) {
        return value;
      }
    }
    return undefined;
  }

  private setStatsEntries(entries: Iterable<[string, number]>): void {
    const next = new Map<string, number>(this.statsSignal());
    for (const [key, value] of entries) {
      next.set(key, value);
    }
    this.statsSignal.set(next);
  }

  private hydrateLexaproCache(): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      const raw = window.localStorage.getItem(LEXAPRO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { savedAt?: number; stats?: Record<string, number> };
      if (!parsed?.savedAt || Date.now() - parsed.savedAt > LEXAPRO_STORAGE_TTL_MS || !parsed.stats) {
        return;
      }
      const entries: Array<[string, number]> = [];
      for (const term of this.searchTerms) {
        const val = parsed.stats[term];
        if (typeof val === 'number' && Number.isFinite(val)) {
          entries.push([term, val]);
        }
      }
      if (entries.length > 0) {
        this.statsSignal.set(new Map(entries));
      }
    } catch {
      // Ignore storage parsing errors
    }
  }

  private persistLexaproCache(statsMap: ReadonlyMap<string, number>): void {
    if (typeof window === 'undefined' || !window.localStorage || statsMap.size === 0) {
      return;
    }
    try {
      const obj: Record<string, number> = {};
      statsMap.forEach((v, k) => { obj[k] = v; });
      window.localStorage.setItem(LEXAPRO_STORAGE_KEY, JSON.stringify({
        savedAt: Date.now(),
        stats: obj
      }));
    } catch {
      // Ignore storage quota errors
    }
  }

  /**
   * Perform an openFDA GET request with automatic retry on transient failures
   * and keyless fallback if a shared API key hits rate/auth limits (403/429).
   */
  private getOpenFda<T>(baseParams: HttpParams): Observable<T> {
    const key = environment.openFdaApiKey;
    const paramsWithKey = key ? baseParams.set('api_key', key) : baseParams;

    return this.httpClient.get<T>(OPEN_FDA_ENDPOINT, { params: paramsWithKey }).pipe(
      catchError((err) => {
        // If a shared static API key is rate-limited or rejected, fall back to keyless per-IP quota
        if (key && (err?.status === 429 || err?.status === 403)) {
          return this.httpClient.get<T>(OPEN_FDA_ENDPOINT, { params: baseParams });
        }
        return throwError(() => err);
      }),
      retry({
        count: 2,
        delay: (err, attempt) => {
          // openFDA uses 404 to indicate zero matching records — never retry 404
          if (err?.status === 404 || err?.status === 400) {
            return throwError(() => err);
          }
          return timer(600 * attempt);
        }
      })
    );
  }

  /**
   * Trigger a fresh load of Lexapro/Escitalopram FAERS reaction counts.
   * Safe to call from retry buttons if a transient network error occurred.
   */
  public refreshLexaproCounts(forceClearCache: boolean = true): void {
    if (this.isRefreshingLexapro) {
      return;
    }
    if (forceClearCache) {
      this.countsCache.delete('counts:escitalopram');
      this.inFlightCounts.delete('counts:escitalopram');
    }
    this.isRefreshingLexapro = true;
    this.loadingSignal.set(true);
    this.progressSignal.set(10);
    this.errorSignal.set(null);

    this.loadLexaproReactionCounts('escitalopram').pipe(
      finalize(() => {
        this.isRefreshingLexapro = false;
        this.loadingSignal.set(false);
      })
    ).subscribe({
      next: () => {
        if (this.statsSignal().size > 0) {
          this.progressSignal.set(100);
          this.persistLexaproCache(this.statsSignal());
        }
      },
      error: (err) => {
        console.error('Error loading FAERS reaction counts:', err);
        if (this.statsSignal().size === 0) {
          this.errorSignal.set('Unable to reach the FDA FAERS API right now.');
        }
      }
    });
  }

  /**
   * Return aggregated count for a specific MedDRA reaction term for a given drug
   * using the cached count aggregation. Case-insensitive, exact-term key lookup.
   */
  public getReactionCountForDrug(drug: string, term: string): Observable<number> {
    const keyLower = term.trim().toLowerCase();
    return this.getLexaproReactionCountsCached(drug).pipe(
      map((results) => {
        const byLower = new Map<string, number>();
        results.forEach(r => {
          if (r.term) byLower.set(r.term.trim().toLowerCase(), Number(r.count) || 0);
        });
        return byLower.get(keyLower) || 0;
      }),
      catchError(err => {
        console.error('getReactionCountForDrug failed', { drug, term, err });
        return of(0);
      })
    );
  }

  /**
   * Convenience: return counts of Tardive dyskinesia reports for VMAT inhibitors
   * Austedo (deutetrabenazine) and Ingrezza (valbenazine).
   */
  public getTdCountsForVmatInhibitors(): Observable<Array<{ drug: string, brand: string, count: number }>> {
    const pairs: Array<{drug: string, brand: string}> = [
      { drug: 'deutetrabenazine', brand: 'Austedo' },
      { drug: 'valbenazine', brand: 'Ingrezza' },
    ];
    const streams = pairs.map(p => this.getReactionCountForDrug(p.drug, 'Tardive dyskinesia').pipe(
      map(count => ({ drug: p.drug, brand: p.brand, count }))
    ));
    return forkJoin(streams);
  }

  /**
   * Get the most frequently reported reaction terms for a drug using openFDA aggregated counts.
   * Returns an array sorted by count desc, limited to `limit` items.
   */
  public getTopReactionsForDrug(drug: string, limit: number = 10): Observable<Array<{ term: string, count: number }>> {
    return this.getLexaproReactionCountsCached(drug).pipe(
      map((results) => {
        const arr: Array<{ term: string, count: number }> = (results || [])
          .map(r => ({ term: r.term, count: Number(r.count) || 0 }))
          .sort((a, b) => b.count - a.count)
          .slice(0, Math.max(0, limit));
        return arr;
      }),
      catchError(err => {
        console.error('getTopReactionsForDrug failed', { drug, err });
        return of([]);
      })
    );
  }

  /**
   * Existing method kept as a fallback; returns full results for the search term.
   * Uses case-insensitive text search in the reaction field.
   * Use sparingly (limit set to 1 if only meta.total is needed).
   */
  getLexaproStatistics(searchTerm: string): Observable<FaersResponseObject> {
    const params = new HttpParams()
      .set('search', `(escitalopram) AND patient.reaction.reactionmeddrapt:"${searchTerm}"`)
      .set('limit', '1');

    return this.getOpenFda<FaersResponseObject>(params);
  }

  /**
   * Use the openFDA `count` parameter to retrieve aggregated counts for reaction terms
   * for the provided drug (e.g. 'escitalopram'). This reduces the number of API calls
   * and returns a lightweight payload containing the list of terms and counts.
   */
  getLexaproReactionCounts(drug: string = 'escitalopram'): Observable<{ term: string, count: number }[]> {
    const params = new HttpParams()
      .set('search', `(${drug})`)
      .set('count', 'patient.reaction.reactionmeddrapt.exact')
      .set('limit', '1000');

    return this.getOpenFda<any>(params).pipe(
      map(response => response?.results || []),
      catchError(err => {
        console.error('Error fetching FAERS reaction counts', err);
        return of([]);
      })
    );
  }

  /**
   * Fetch counts for provided reactions using openFDA count=patient.reaction.reactionmeddrapt.exact,
   * then build a dictionary mapping each requested reaction to its count if present,
   * or undefined if not returned (indicating "unknown / possibly non-zero but below API cutoff").
   * Terms are normalized with uppercase + trimmed for matching.
   *
   * Example:
   *   reactions = ['INAPPROPRIATE SEXUAL BEHAVIOR','SEXUAL DYSFUNCTION']
   *   => { 'INAPPROPRIATE SEXUAL BEHAVIOR': 12, 'SEXUAL DYSFUNCTION': undefined }
   */
  getCountsForReactions(
    reactions: string[],
    drug: string = 'escitalopram',
    extraSearch?: string
  ): Observable<Record<string, number | undefined>> {
    if (!reactions || reactions.length === 0) {
      return of({});
    }

    // Build base params: drug search plus optional extra search filters (e.g., date range)
    let searchBase = `(${drug})`;
    if (extraSearch && extraSearch.trim()) {
      searchBase = `${searchBase} AND (${extraSearch.trim()})`;
    }

    let params = new HttpParams()
      .set('search', searchBase)
      .set('count', 'patient.reaction.reactionmeddrapt.exact')
      .set('limit', '1000');

    const key = environment.openFdaApiKey;
    if (key) params = params.set('api_key', key);

    return this.httpClient.get<any>('https://api.fda.gov/drug/event.json', { params }).pipe(
      map(resp => {
        const results: Array<{ term: string, count: number }> = resp?.results || [];
        // Normalize API result terms to UPPERCASE and trim whitespace
        const apiMap = new Map<string, number>();
        results.forEach(r => {
          const term = (r.term || '').toString().trim().toUpperCase();
          const count = Number(r.count) || 0;
          if (term) apiMap.set(term, count);
        });

        // Build output mapping: requested reactions normalized to UPPERCASE
        const out: Record<string, number | undefined> = {};
        reactions.forEach(raw => {
          const key = (raw || '').toString().trim().toUpperCase();
          if (!key) {
            out[raw] = undefined;
            return;
          }
          // return count if present; else undefined (unknown / not in top-N)
          out[raw] = apiMap.has(key) ? apiMap.get(key) : undefined;
        });
        return out;
      }),
      catchError(err => {
        console.error('Error fetching counts for reactions', err);
        // On error, mark all as undefined to avoid falsely showing zeros
        const out: Record<string, number | undefined> = {};
        reactions.forEach(r => out[r] = undefined);
        return of(out);
      })
    );
  }

  /**
   * Simple in-memory cache for counts with a TTL to avoid hitting the API repeatedly in short bursts.
   */
  private countsCache = new Map<string, { expiresAt: number, results: { term: string, count: number }[] }>();
  private CACHE_TTL_MS = 1000 * 60 * 10; // 10 minutes

  private getLexaproReactionCountsCached(drug: string = 'escitalopram') {
    const key = `counts:${drug}`;
    const existing = this.countsCache.get(key);
    if (existing && existing.expiresAt > Date.now() && existing.results.length > 0) {
      return of(existing.results);
    }

    const inFlight = this.inFlightCounts.get(key);
    if (inFlight) {
      return inFlight;
    }

    const request$ = this.getLexaproReactionCounts(drug).pipe(
      tap(results => {
        // Never cache empty results caused by transient network/API errors
        if (results && results.length > 0) {
          this.countsCache.set(key, { expiresAt: Date.now() + this.CACHE_TTL_MS, results });
        }
      }),
      finalize(() => this.inFlightCounts.delete(key)),
      shareReplay(1)
    );

    this.inFlightCounts.set(key, request$);
    return request$;
  }

  /**
   * Return the number of matching FAERS reports for a search term. This uses
   * case-insensitive text search in the reaction field to find matches.
   * The `limit` is set to 1 for minimum payload; the response meta.results.total contains
   * the full number of matching reports.
   */
  getLexaproReportsCount(searchTerm: string, drug: string = 'escitalopram'): Observable<number> {
    const params = new HttpParams()
      .set('search', `(${drug}) AND patient.reaction.reactionmeddrapt:"${searchTerm}"`)
      .set('limit', '1');

    return this.getOpenFda<FaersResponseObject>(params).pipe(
      map(response => response?.meta?.results?.total ?? 0),
      catchError(err => {
        if (err?.status !== 404) {
          console.error(`Error fetching count for ${searchTerm}`, err);
        }
        return of(0);
      })
    );
  }

  private perTermCache = new Map<string, { expiresAt: number, count: number }>();
  private CACHE_TTL_PER_TERM_MS = 1000 * 60 * 10; // 10 minutes

  getLexaproReportsCountCached(searchTerm: string) {
    const key = `term:${searchTerm}`.toLowerCase();
    const cached = this.perTermCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return of(cached.count);
    }
    return this.getLexaproReportsCount(searchTerm).pipe(
      tap(count => {
        if (count > 0) {
          this.perTermCache.set(key, { expiresAt: Date.now() + this.CACHE_TTL_PER_TERM_MS, count });
        }
      })
    );
  }

  /**
   * Load per-term counts using one request per term (accurate) but limited concurrency.
   * This maps counts into `this.statsSignal`. Accuracy is prioritized: we perform exact searches
   * for each configured term rather than using global reaction counts where text variations
   * cause mismatches.
   */
  loadAllLexaproReportsCounts(concurrency = 3) {
    return from(this.searchTerms).pipe(
      mergeMap((searchTerm) =>
        this.getLexaproReportsCountCached(searchTerm).pipe(
          tap(count => this.setStatsEntries([[searchTerm, count]])),
          catchError(err => {
            console.error(`Error in per-term count pipeline for ${searchTerm}`, err);
            this.setStatsEntries([[searchTerm, 0]]);
            return of(0);
          })
        ), concurrency
      )
    );
  }

  private findTermCountInMap(term: string, termMap: Map<string, number>): number | undefined {
    const normalized = term.trim().toLowerCase();
    if (termMap.has(normalized)) {
      return termMap.get(normalized);
    }

    const noSpaces = normalized.replace(/\s+/g, '');
    for (const [key, count] of termMap.entries()) {
      if (key.replace(/\s+/g, '') === noSpaces) {
        return count;
      }
    }

    const syns = this.reactionSynonyms[term] || [];
    for (const s of syns) {
      const sKey = s.trim().toLowerCase();
      if (termMap.has(sKey)) {
        return termMap.get(sKey);
      }
    }

    return undefined;
  }

  /**
   * Loads counts for `searchTerms` using an aggregated openFDA `count` query for the drug,
   * followed by a single batched OR count query for lower-frequency MedDRA terms and a
   * tokenized fallback for broader non-PT labels (e.g. "Assault").
   */
  loadLexaproReactionCounts(drug: string = 'escitalopram') {
    return this.getLexaproReactionCountsCached(drug).pipe(
      mergeMap((results) => {
        if (!results || results.length === 0) {
          return throwError(() => new Error('Empty openFDA FAERS response'));
        }

        const termMap = new Map<string, number>();
        results.forEach(r => {
          if (r.term) {
            termMap.set(r.term.trim().toLowerCase(), Number(r.count) || 0);
          }
        });

        const matchedEntries: Array<[string, number]> = [];
        const unmatched: string[] = [];

        this.searchTerms.forEach(searchterm => {
          const count = this.findTermCountInMap(searchterm, termMap);
          if (count !== undefined) {
            matchedEntries.push([searchterm, count]);
          } else {
            unmatched.push(searchterm);
          }
        });

        if (matchedEntries.length > 0) {
          this.setStatsEntries(matchedEntries);
        }
        this.progressSignal.set(unmatched.length === 0 ? 100 : 60);

        if (unmatched.length === 0) {
          return of(true);
        }

        // Batched OR query for terms outside the top-1000 global reactions
        const queryTerms = unmatched.flatMap(term => [term, ...(this.reactionSynonyms[term] || [])]);
        const uniqueQueryTerms = Array.from(new Set(queryTerms));
        const orExpr = uniqueQueryTerms
          .map(qt => `patient.reaction.reactionmeddrapt:"${qt}"`)
          .join(' OR ');

        const params = new HttpParams()
          .set('search', `(${drug}) AND (${orExpr})`)
          .set('count', 'patient.reaction.reactionmeddrapt.exact')
          .set('limit', '1000');

        return this.getOpenFda<any>(params).pipe(
          catchError(err => {
            if (err?.status !== 404) {
              console.error('Error during fallback reaction counts', err);
            }
            return of({ results: [] });
          }),
          mergeMap((resp) => {
            const rows: Array<{ term: string; count: number }> = resp?.results || [];
            const fallbackMap = new Map<string, number>();
            rows.forEach(r => {
              if (r.term) {
                fallbackMap.set(r.term.trim().toLowerCase(), Number(r.count) || 0);
              }
            });

            const fallbackEntries: Array<[string, number]> = [];
            const stillMissing: string[] = [];

            unmatched.forEach(term => {
              const count = this.findTermCountInMap(term, fallbackMap);
              if (count !== undefined) {
                fallbackEntries.push([term, count]);
              } else {
                stillMissing.push(term);
              }
            });

            if (fallbackEntries.length > 0) {
              this.setStatsEntries(fallbackEntries);
            }
            this.progressSignal.set(stillMissing.length === 0 ? 100 : 85);

            if (stillMissing.length === 0) {
              return of(true);
            }

            // Final tokenized meta.results.total fallback for broader terms that aren't a single MedDRA PT (e.g. "Assault")
            const exactCalls = stillMissing.map(term =>
              this.getLexaproReportsCount(term, drug).pipe(
                map((count): [string, number] => [term, count])
              )
            );

            return forkJoin(exactCalls).pipe(
              tap((resolvedEntries) => {
                this.setStatsEntries(resolvedEntries);
                this.progressSignal.set(100);
              }),
              map(() => true)
            );
          })
        );
      })
    );
  }

  /**
   * Exact field query for a given MedDRA PT using patient.reaction.reactionmeddrapt.exact
   * for escitalopram. Returns meta.results.total as count.
   */
  private getLexaproExactCount(term: string): Observable<number> {
    let params = new HttpParams()
      .set('search', `(escitalopram) AND patient.reaction.reactionmeddrapt.exact:"${term}"`)
      .set('limit', '1');
    const key = environment.openFdaApiKey;
    if (key) params = params.set('api_key', key);
    return this.httpClient.get<FaersResponseObject>('https://api.fda.gov/drug/event.json', { params }).pipe(
      map(resp => resp?.meta?.results?.total ?? 0),
      catchError(err => {
        // openFDA returns 404 when a reaction term has 0 matching reports
        if (err?.status !== 404) {
          console.error('[FAERS] Exact count query failed for term:', term, err?.message || err);
        }
        return of(0);
      })
    );
  }

  /**
   * Load the count of suicide reports attributed to Prozac (fluoxetine).
   * Searches for 'Completed Suicide' reactions associated with fluoxetine.
   */
  loadProzacSuicideCount(): Observable<number> {
    let params = new HttpParams()
      .set('search', '(fluoxetine) AND (Completed Suicide)')
      .set('limit', '1');

    const key = environment.openFdaApiKey;
    if (key) {
      params = params.set('api_key', key);
    }

    return this.httpClient.get<FaersResponseObject>('https://api.fda.gov/drug/event.json', { params }).pipe(
      map(response => response?.meta?.results?.total ?? 0),
      catchError(err => {
        if (err?.status !== 404) {
          console.error('[FAERS] Error fetching Prozac suicide count:', err?.message || err);
        }
        return of(0);
      })
    );
  }

  /**
   * Retrieve aggregated reaction counts for a given drug (by generic or substance name text search),
   * then filter down to violent reaction terms and map into per-drug maps.
   */
  private loadViolentCountsForDrug(drug: string): Observable<{ drug: string, counts: Record<string, number>, total: number }> {
    return this.getLexaproReactionCountsCached(drug).pipe(
      map((results) => {
        const byTermLower = new Map<string, number>();
        results.forEach(r => {
          if (r.term) byTermLower.set(r.term.trim().toLowerCase(), r.count);
        });
        const counts: Record<string, number> = {};
        let total = 0;
        this.violentReactionTerms.forEach(term => {
          const key = term.trim().toLowerCase();
          const c = byTermLower.get(key) ?? 0;
          counts[term] = c;
          total += c;
        });
        this.violentCountsByDrug.set(drug, counts);
        this.violentTotalsByDrug.set(drug, total);
        return { drug, counts, total };
      }),
      catchError(err => {
        console.error(`[FAERS] Failed to load violent counts for ${drug}:`, err?.message || err);
        const empty: Record<string, number> = {};
        this.violentReactionTerms.forEach(t => empty[t] = 0);
        this.violentCountsByDrug.set(drug, empty);
        this.violentTotalsByDrug.set(drug, 0);
        return of({ drug, counts: empty, total: 0 });
      })
    );
  }

  /**
   * Load violent reaction counts for a list of drugs (generic names), returns
   * an array summary with counts and totals per drug.
   */
  loadViolenceCountsForDrugs(drugs: string[]): Observable<{ drug: string, counts: Record<string, number>, total: number }[]> {
    if (!drugs || drugs.length === 0) return of([]);
    const streams = drugs.map(d => this.loadViolentCountsForDrug(d));
    if (streams.length === 1) {
      return streams[0].pipe(map(v => [v]));
    }
    return forkJoin(streams);
  }

  /**
   * For each drug, retrieve aggregated reaction counts and extract totals for
   * 'Completed Suicide' and 'Homicide'. Returns array entries per drug.
   */
  getSuicideHomicideCountsByDrug(drugs: string[]): Observable<Array<{ drug: string, suicide: number, homicide: number }>> {
    if (!drugs || drugs.length === 0) return of([]);
    const streams = drugs.map(drug => this.getLexaproReactionCountsCached(drug).pipe(
      map(results => {
        const lower = new Map<string, number>();
        results.forEach(r => {
          if (r.term) lower.set(r.term.trim().toLowerCase(), r.count || 0);
        });
        const suicide = lower.get('completed suicide') || 0;
        const homicide = lower.get('homicide') || 0;
        return { drug, suicide, homicide };
      }),
      catchError(err => {
        console.error(`[FAERS] Failed suicide/homicide counts for ${drug}:`, err?.message || err);
        return of({ drug, suicide: 0, homicide: 0 });
      })
    ));
    return forkJoin(streams);
  }

  /**
   * For each drug, compute totals for Violence (sum of violentReactionTerms) and
   * Suicide (Completed Suicide + Suicidal ideation) using aggregated reaction counts.
   */
  getViolenceAndSuicideCountsByDrug(drugs: string[]): Observable<Array<{ drug: string, violence: number, suicide: number }>> {
    if (!drugs || drugs.length === 0) return of([]);
    const streams = drugs.map(drug => this.getLexaproReactionCountsCached(drug).pipe(
      map(results => {
        const lower = new Map<string, number>();
        results.forEach(r => {
          if (r.term) lower.set(r.term.trim().toLowerCase(), r.count || 0);
        });
        let violenceTotal = 0;
        this.violentReactionTerms.forEach(t => {
          violenceTotal += lower.get(t.trim().toLowerCase()) || 0;
        });
        const suicideTotal = (lower.get('completed suicide') || 0) + (lower.get('suicidal ideation') || 0);
        return { drug, violence: violenceTotal, suicide: suicideTotal };
      }),
      catchError(err => {
        console.error(`[FAERS] Failed violence/suicide counts for ${drug}:`, err?.message || err);
        return of({ drug, violence: 0, suicide: 0 });
      })
    ));
    return forkJoin(streams);
  }

  /**
   * Build an OR search group for drugs to combine SSRIs/SNRIs in a single query.
   */
  private buildDrugOr(drugs: string[]): string {
    const safe = (drugs || this.ssriSnriDrugs).map(d => d.trim()).filter(Boolean);
    return `(${safe.join(' OR ')})`;
  }

  /**
   * Return yearly counts for a MedDRA reaction term across provided drugs, using openFDA count=receivedate.
   */
  getYearlyCountsForTermAcrossDrugs(term: string, drugs?: string[]): Observable<Record<string, number>> {
    const drugOr = this.buildDrugOr(drugs || this.ssriSnriDrugs);
    let params = new HttpParams()
      .set('search', `${drugOr} AND patient.reaction.reactionmeddrapt.exact:"${term}"`)
      .set('count', 'receivedate')
      .set('limit', '1000');

    const key = environment.openFdaApiKey;
    if (key) params = params.set('api_key', key);

    return this.httpClient.get<any>('https://api.fda.gov/drug/event.json', { params }).pipe(
      map(resp => {
        const out: Record<string, number> = {};
        const rows = resp?.results || [];
        rows.forEach((r: any) => {
          const dateStr: string = r.time;
          const count: number = r.count || 0;
          const year = (dateStr || '').substring(0, 4);
          if (year) out[year] = (out[year] || 0) + count;
        });
        return out;
      }),
      catchError(err => {
        if (err?.status !== 404) {
          console.error(`[FAERS] Error fetching yearly counts for term '${term}':`, err?.message || err);
        }
        return of({});
      })
    );
  }

  /**
   * Sum yearly counts across multiple terms for the provided drugs.
   */
  getYearlyCountsForTermsSum(terms: string[], drugs?: string[]): Observable<Record<string, number>> {
    if (!terms || terms.length === 0) return of({});
    const streams = terms.map(t => this.getYearlyCountsForTermAcrossDrugs(t, drugs));
    return forkJoin(streams).pipe(
      map(arr => {
        const out: Record<string, number> = {};
        arr.forEach(mapByYear => {
          Object.keys(mapByYear).forEach(year => {
            out[year] = (out[year] || 0) + (mapByYear[year] || 0);
          });
        });
        return out;
      }),
      catchError(err => {
        console.error('[FAERS] Error summing yearly counts for terms:', err?.message || err);
        return of({});
      })
    );
  }

  getGoogleAnalyticsData() {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
    const yyyy = today.getFullYear();
    const CLIENT_ID = 'G-8YE7QMZHQD';

    const todayString = yyyy + '/' + mm + '/' + dd;

    const body = {
      viewId: "1",
    };
    this.httpClient.post('https://analyticsreporting.googleapis.com/v4/userActivity:search', body);
  }

  /**
   * Return daily counts (by receivedate) for a MedDRA reaction term for a single drug.
   * Date format returned by openFDA is YYYYMMDD; we preserve that as the key.
   */
  getDailyCountsForTerm(drug: string, term: string): Observable<Record<string, number>> {
    let params = new HttpParams()
      .set('search', `(${drug}) AND patient.reaction.reactionmeddrapt.exact:"${term}"`)
      .set('count', 'receivedate')
      .set('limit', '1000');

    const key = environment.openFdaApiKey;
    if (key) params = params.set('api_key', key);

    return this.httpClient.get<any>('https://api.fda.gov/drug/event.json', { params }).pipe(
      map(resp => {
        const out: Record<string, number> = {};
        const rows = resp?.results || [];
        rows.forEach((r: any) => {
          const dateStr: string = r.time;
          const count: number = r.count || 0;
          if (dateStr) out[dateStr] = (out[dateStr] || 0) + count;
        });
        return out;
      }),
      catchError(err => {
        if (err?.status !== 404) {
          console.error(`[FAERS] Error fetching daily counts for term '${term}' (drug: ${drug}):`, err?.message || err);
        }
        return of({});
      })
    );
  }

  /**
   * Sum daily counts across multiple terms for the provided single drug.
   */
  getDailyCountsSumForTerms(drug: string, terms: string[]): Observable<Record<string, number>> {
    if (!terms || terms.length === 0) return of({});
    const streams = terms.map(t => this.getDailyCountsForTerm(drug, t));
    return forkJoin(streams).pipe(
      map(arr => {
        const out: Record<string, number> = {};
        arr.forEach(mapByDate => {
          Object.keys(mapByDate).forEach(date => {
            out[date] = (out[date] || 0) + (mapByDate[date] || 0);
          });
        });
        return out;
      }),
      catchError(err => {
        console.error('[FAERS] Error summing daily counts for terms:', err?.message || err);
        return of({});
      })
    );
  }

}
