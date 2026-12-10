import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsVsForestComponent } from './us-vs-forest.component';

describe('UsVsForestComponent', () => {
  let component: UsVsForestComponent;
  let fixture: ComponentFixture<UsVsForestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UsVsForestComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UsVsForestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
