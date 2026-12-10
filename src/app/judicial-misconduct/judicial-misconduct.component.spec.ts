import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JudicialMisconductComponent } from './judicial-misconduct.component';

describe('JudicialMisconductComponent', () => {
  let component: JudicialMisconductComponent;
  let fixture: ComponentFixture<JudicialMisconductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JudicialMisconductComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(JudicialMisconductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
