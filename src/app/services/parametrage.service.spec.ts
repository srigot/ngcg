import { TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import { of } from 'rxjs';
import { AuthService } from './auth.service';

import { ParametrageService } from './parametrage.service';

describe('ParametrageService', () => {
  let service: ParametrageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Firestore, useValue: {} },
        { provide: AuthService, useValue: { user$: of(null) } },
      ],
    });
    service = TestBed.inject(ParametrageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
