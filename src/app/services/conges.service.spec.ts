import { TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
import { CalendarService } from './calendar.service';
import { ParametrageService } from './parametrage.service';

import { CongesService } from './conges.service';

describe('CongesService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      { provide: Firestore, useValue: {} },
      { provide: AuthService, useValue: { user$: of(null) } },
      { provide: CalendarService, useValue: {} },
      { provide: ParametrageService, useValue: { showHistorique: true } },
    ],
  }));

  it('should be created', () => {
    const service: CongesService = TestBed.inject(CongesService);
    expect(service).toBeTruthy();
  });
});
