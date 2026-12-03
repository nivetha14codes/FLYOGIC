import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifyTicket } from './verify-ticket';

describe('VerifyTicket', () => {
  let component: VerifyTicket;
  let fixture: ComponentFixture<VerifyTicket>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerifyTicket],
    }).compileComponents();

    fixture = TestBed.createComponent(VerifyTicket);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
