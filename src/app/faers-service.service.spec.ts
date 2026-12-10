import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FaersServiceService, FaersResponseObject } from './faers-service.service';
import { environment } from 'src/environments/environment';

describe('FaersServiceService', () => {
  let service: FaersServiceService;
  let httpMock: HttpTestingController;
  const API_URL = 'https://api.fda.gov/drug/event.json';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [FaersServiceService]
    });
    service = TestBed.inject(FaersServiceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Service Initialization', () => {
    it('should initialize with correct default values', () => {
      expect(service.stats).toBeDefined();
      expect(service.loading).toBe(true);
      expect(service.progress).toBeGreaterThanOrEqual(0);
      expect(service.searchTerms).toBeDefined();
      expect(service.searchTerms.length).toBeGreaterThan(0);
    });

    it('should have sorted search terms', () => {
      const sorted = [...service.searchTerms].sort();
      expect(service.searchTerms).toEqual(sorted);
    });

    it('should have violent reaction terms defined', () => {
      expect(service.violentReactionTerms).toBeDefined();
      expect(service.violentReactionTerms.length).toBeGreaterThan(0);
      expect(service.violentReactionTerms).toContain('Homicide');
      expect(service.violentReactionTerms).toContain('Aggression');
    });

    it('should have brand name mappings', () => {
      expect(service.brandByGeneric['fluoxetine']).toBe('Prozac');
      expect(service.brandByGeneric['escitalopram']).toBe('Lexapro');
      expect(service.brandByGeneric['paroxetine']).toBe('Paxil');
    });
  });

  describe('getLexaproStatistics', () => {
    it('should fetch statistics for a search term', (done) => {
      const searchTerm = 'Homicide';
      const mockResponse: FaersResponseObject = {
        meta: {
          disclaimer: 'test',
          terms: 'test',
          license: 'test',
          last_updated: '2023-01-01',
          results: { skip: 0, limit: 1, total: 42 }
        },
        results: []
      };

      service.getLexaproStatistics(searchTerm).subscribe((response) => {
        expect(response).toEqual(mockResponse);
        expect(response.meta.results.total).toBe(42);
        done();
      });

      const req = httpMock.expectOne((request) => {
        return request.url === API_URL && 
               !!request.params.get('search')?.includes(searchTerm) &&
               !!request.params.get('search')?.includes('escitalopram');
      });
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('getLexaproReactionCounts', () => {
    it('should fetch aggregated reaction counts for a drug', (done) => {
      const drug = 'escitalopram';
      const mockResponse = {
        results: [
          { term: 'Homicide', count: 25 },
          { term: 'Aggression', count: 150 },
          { term: 'Suicidal ideation', count: 500 }
        ]
      };

      service.getLexaproReactionCounts(drug).subscribe((results) => {
        expect(results.length).toBe(3);
        expect(results[0].term).toBe('Homicide');
        expect(results[0].count).toBe(25);
        done();
      });

      const req = httpMock.expectOne((request) => {
        return request.url === API_URL && 
               request.params.get('count') === 'patient.reaction.reactionmeddrapt.exact';
      });
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should handle errors gracefully', (done) => {
      service.getLexaproReactionCounts('testdrug').subscribe((results) => {
        expect(results).toEqual([]);
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('getCountsForReactions', () => {
    it('should return counts for specified reactions', (done) => {
      const reactions = ['Homicide', 'Aggression'];
      const mockResponse = {
        results: [
          { term: 'HOMICIDE', count: 30 },
          { term: 'AGGRESSION', count: 120 }
        ]
      };

      service.getCountsForReactions(reactions).subscribe((counts) => {
        expect(counts['Homicide']).toBe(30);
        expect(counts['Aggression']).toBe(120);
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.flush(mockResponse);
    });

    it('should return undefined for reactions not in API results', (done) => {
      const reactions = ['Homicide', 'NonExistentReaction'];
      const mockResponse = {
        results: [{ term: 'HOMICIDE', count: 30 }]
      };

      service.getCountsForReactions(reactions).subscribe((counts) => {
        expect(counts['Homicide']).toBe(30);
        expect(counts['NonExistentReaction']).toBeUndefined();
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.flush(mockResponse);
    });

    it('should return empty object for empty reactions array', (done) => {
      service.getCountsForReactions([]).subscribe((counts) => {
        expect(counts).toEqual({});
        done();
      });
    });
  });

  describe('getLexaproReportsCount', () => {
    it('should return the total count from meta.results.total', (done) => {
      const searchTerm = 'Suicidal ideation';
      const mockResponse: FaersResponseObject = {
        meta: {
          disclaimer: 'test',
          terms: 'test',
          license: 'test',
          last_updated: '2023-01-01',
          results: { skip: 0, limit: 1, total: 450 }
        },
        results: []
      };

      service.getLexaproReportsCount(searchTerm).subscribe((count) => {
        expect(count).toBe(450);
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.flush(mockResponse);
    });

    it('should return 0 on error', (done) => {
      service.getLexaproReportsCount('test').subscribe((count) => {
        expect(count).toBe(0);
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('loadProzacSuicideCount', () => {
    it('should fetch suicide count for Prozac', (done) => {
      const mockResponse: FaersResponseObject = {
        meta: {
          disclaimer: 'test',
          terms: 'test',
          license: 'test',
          last_updated: '2023-01-01',
          results: { skip: 0, limit: 1, total: 789 }
        },
        results: []
      };

      service.loadProzacSuicideCount().subscribe((count) => {
        expect(count).toBe(789);
        done();
      });

      const req = httpMock.expectOne((request) => {
        return request.url === API_URL && 
               !!request.params.get('search')?.includes('fluoxetine') &&
               !!request.params.get('search')?.includes('Completed Suicide');
      });
      req.flush(mockResponse);
    });
  });

  describe('getSuicideHomicideCountsByDrug', () => {
    it('should return suicide and homicide counts for multiple drugs', (done) => {
      const drugs = ['fluoxetine', 'escitalopram'];
      const mockResponse1 = {
        results: [
          { term: 'Completed suicide', count: 500 },
          { term: 'Homicide', count: 25 }
        ]
      };
      const mockResponse2 = {
        results: [
          { term: 'Completed suicide', count: 300 },
          { term: 'Homicide', count: 15 }
        ]
      };

      service.getSuicideHomicideCountsByDrug(drugs).subscribe((results) => {
        expect(results.length).toBe(2);
        expect(results[0].drug).toBe('fluoxetine');
        expect(results[0].suicide).toBe(500);
        expect(results[0].homicide).toBe(25);
        expect(results[1].drug).toBe('escitalopram');
        expect(results[1].suicide).toBe(300);
        expect(results[1].homicide).toBe(15);
        done();
      });

      const req1 = httpMock.expectOne((request) => 
        request.url === API_URL && !!request.params.get('search')?.includes('fluoxetine')
      );
      const req2 = httpMock.expectOne((request) => 
        request.url === API_URL && !!request.params.get('search')?.includes('escitalopram')
      );
      
      req1.flush(mockResponse1);
      req2.flush(mockResponse2);
    });

    it('should return empty array for empty drugs list', (done) => {
      service.getSuicideHomicideCountsByDrug([]).subscribe((results) => {
        expect(results).toEqual([]);
        done();
      });
    });
  });

  describe('getViolenceAndSuicideCountsByDrug', () => {
    it('should calculate violence and suicide totals', (done) => {
      const drugs = ['fluoxetine'];
      const mockResponse = {
        results: [
          { term: 'Homicide', count: 25 },
          { term: 'Aggression', count: 100 },
          { term: 'Assault', count: 50 },
          { term: 'Completed suicide', count: 500 },
          { term: 'Suicidal ideation', count: 800 }
        ]
      };

      service.getViolenceAndSuicideCountsByDrug(drugs).subscribe((results) => {
        expect(results.length).toBe(1);
        expect(results[0].drug).toBe('fluoxetine');
        expect(results[0].violence).toBeGreaterThan(0);
        expect(results[0].suicide).toBe(1300);
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.flush(mockResponse);
    });
  });

  describe('getYearlyCountsForTermAcrossDrugs', () => {
    it('should aggregate counts by year', (done) => {
      const term = 'Homicide';
      const mockResponse = {
        results: [
          { time: '20200115', count: 10 },
          { time: '20200520', count: 15 },
          { time: '20210310', count: 20 },
          { time: '20210825', count: 25 }
        ]
      };

      service.getYearlyCountsForTermAcrossDrugs(term).subscribe((yearly) => {
        expect(yearly['2020']).toBe(25);
        expect(yearly['2021']).toBe(45);
        done();
      });

      const req = httpMock.expectOne((request) => 
        request.url === API_URL && request.params.get('count') === 'receivedate'
      );
      req.flush(mockResponse);
    });

    it('should handle errors gracefully', (done) => {
      service.getYearlyCountsForTermAcrossDrugs('test').subscribe((yearly) => {
        expect(yearly).toEqual({});
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('getDailyCountsForTerm', () => {
    it('should return daily counts for a drug and term', (done) => {
      const drug = 'escitalopram';
      const term = 'Aggression';
      const mockResponse = {
        results: [
          { time: '20200115', count: 5 },
          { time: '20200116', count: 3 },
          { time: '20200117', count: 7 }
        ]
      };

      service.getDailyCountsForTerm(drug, term).subscribe((daily) => {
        expect(daily['20200115']).toBe(5);
        expect(daily['20200116']).toBe(3);
        expect(daily['20200117']).toBe(7);
        done();
      });

      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.flush(mockResponse);
    });
  });

  describe('getDailyCountsSumForTerms', () => {
    it('should sum daily counts across multiple terms', (done) => {
      const drug = 'fluoxetine';
      const terms = ['Homicide', 'Aggression'];
      const mockResponse1 = {
        results: [
          { time: '20200115', count: 5 },
          { time: '20200116', count: 3 }
        ]
      };
      const mockResponse2 = {
        results: [
          { time: '20200115', count: 10 },
          { time: '20200117', count: 7 }
        ]
      };

      service.getDailyCountsSumForTerms(drug, terms).subscribe((daily) => {
        expect(daily['20200115']).toBe(15); // 5 + 10
        expect(daily['20200116']).toBe(3);  // 3 + 0
        expect(daily['20200117']).toBe(7);  // 0 + 7
        done();
      });

      const req1 = httpMock.expectOne((request) => 
        request.url === API_URL && !!request.params.get('search')?.includes('Homicide')
      );
      const req2 = httpMock.expectOne((request) => 
        request.url === API_URL && !!request.params.get('search')?.includes('Aggression')
      );
      
      req1.flush(mockResponse1);
      req2.flush(mockResponse2);
    });

    it('should return empty object for empty terms array', (done) => {
      service.getDailyCountsSumForTerms('test', []).subscribe((daily) => {
        expect(daily).toEqual({});
        done();
      });
    });
  });

  describe('Caching', () => {
    it('should cache reaction counts to avoid duplicate API calls', (done) => {
      const drug = 'escitalopram';
      const mockResponse = {
        results: [{ term: 'Homicide', count: 25 }]
      };

      // First call
      service.getLexaproReactionCounts(drug).subscribe(() => {
        // Second call should use cache
        service.getLexaproReactionCounts(drug).subscribe((results) => {
          expect(results[0].count).toBe(25);
          done();
        });
      });

      // Should only have one HTTP request due to caching
      const req = httpMock.expectOne((request) => request.url === API_URL);
      req.flush(mockResponse);
    });
  });
});

export { FaersServiceService };
