/// <reference types="jasmine" />
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { JudicialAnalysisComponent } from './judicial-analysis.component';

describe('JudicialAnalysisComponent', () => {
  let component: JudicialAnalysisComponent;
  let fixture: ComponentFixture<JudicialAnalysisComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [JudicialAnalysisComponent],
        imports: [CommonModule, RouterTestingModule],
      })
        .compileComponents()
        .then(() => {
          fixture = TestBed.createComponent(JudicialAnalysisComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
        });
    }),
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose judge and prosecutor cards', () => {
    expect(component.judgesAndProsecutors).toBeDefined();
    expect(component.judgesAndProsecutors.length).toBeGreaterThan(0);
  });

  it('should expose explanatory sections', () => {
    expect(component.sections).toBeDefined();
    expect(component.sections.length).toBeGreaterThan(0);
  });
});
