import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LondonGaddComponent } from './london-gadd.component';

describe('LondonGaddComponent', () => {
  let component: LondonGaddComponent;
  let fixture: ComponentFixture<LondonGaddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LondonGaddComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LondonGaddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
