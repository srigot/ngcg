import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DocumentData, DocumentReference } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import moment from 'moment';
import { of } from 'rxjs';
import { CongesService } from 'src/app/services/conges.service';
import { TypesService } from 'src/app/services/types.service';
import { ListeCongesModule } from '../liste-conges.module';

import { EditComponent } from './edit.component';

describe('EditComponent', () => {
  let component: EditComponent;
  let fixture: ComponentFixture<EditComponent>;
  let congesService: jasmine.SpyObj<CongesService>;

  beforeEach(waitForAsync(() => {
    congesService = jasmine.createSpyObj<CongesService>('CongesService', [
      'getConge', 'saveCongesWithCalendar', 'updateCongeWithCalendar', 'deleteConges',
    ]);
    congesService.getConge.and.returnValue(of(undefined));
    congesService.saveCongesWithCalendar.and.returnValue(Promise.resolve({} as DocumentReference<DocumentData>));
    congesService.updateCongeWithCalendar.and.returnValue(Promise.resolve());
    congesService.deleteConges.and.returnValue(Promise.resolve());
    const typesService = jasmine.createSpyObj<TypesService>('TypesService', ['getTypesAvecRestantFiltres']);
    typesService.getTypesAvecRestantFiltres.and.returnValue(of([]));

    TestBed.configureTestingModule({
      imports: [ListeCongesModule, NoopAnimationsModule, RouterTestingModule],
      providers: [
        { provide: CongesService, useValue: congesService },
        { provide: TypesService, useValue: typesService },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should compile', () => {
    expect(component).toBeTruthy();
  });

  it('does not save an incomplete leave form', () => {
    component.onSubmit();

    expect(congesService.saveCongesWithCalendar).not.toHaveBeenCalled();
  });

  it('saves a valid new leave and returns to the leave list', async () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    component.congeForm.setValue({
      dateDebut: moment('2026-12-22'),
      dateFin: moment('2026-12-23'),
      joursPris: [{ type: 'annual', nombreJours: 2 }],
      previsionnel: true,
    });

    component.onSubmit();
    await fixture.whenStable();

    expect(congesService.saveCongesWithCalendar).toHaveBeenCalledWith(jasmine.objectContaining({
      joursPris: [{ type: 'annual', nombreJours: 2 }],
      previsionnel: true,
    }));
    const savedConge = congesService.saveCongesWithCalendar.calls.mostRecent().args[0];
    expect(savedConge.dateDebut.format('YYYY-MM-DD')).toBe('2026-12-22');
    expect(savedConge.dateFin.format('YYYY-MM-DD')).toBe('2026-12-23');
    expect(router.navigate).toHaveBeenCalledWith(['/conges']);
  });
});
