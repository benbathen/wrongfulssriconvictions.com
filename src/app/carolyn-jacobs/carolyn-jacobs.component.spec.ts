import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarolynJacobsComponent } from './carolyn-jacobs.component';

describe('CarolynJacobsComponent', () => {
  let component: CarolynJacobsComponent;
  let fixture: ComponentFixture<CarolynJacobsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CarolynJacobsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CarolynJacobsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
