import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SsrisIllegalComponent } from './ssris-illegal.component';

describe('SsrisIllegalComponent', () => {
  let component: SsrisIllegalComponent;
  let fixture: ComponentFixture<SsrisIllegalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SsrisIllegalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SsrisIllegalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
