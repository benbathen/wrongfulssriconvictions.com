import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { FaersServiceService } from '../faers-service.service';

import { TardiveDyskenisiaComponent } from './tardive-dyskenisia.component';

describe('TardiveDyskenisiaComponent', () => {
  let component: TardiveDyskenisiaComponent;
  let fixture: ComponentFixture<TardiveDyskenisiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TardiveDyskenisiaComponent],
      providers: [
        provideRouter([]),
        {
          provide: FaersServiceService,
          useValue: {
            getTdCountsForVmatInhibitors: () => of([]),
            getTopReactionsForDrug: () => of([])
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TardiveDyskenisiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
