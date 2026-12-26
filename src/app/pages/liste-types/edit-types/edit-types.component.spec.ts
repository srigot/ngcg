import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DocumentData, DocumentReference } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import moment from 'moment';
import { of } from 'rxjs';
import { TypesService } from 'src/app/services/types.service';
import { ListeTypesModule } from '../liste-types.module';

import { EditTypesComponent } from './edit-types.component';

describe('EditTypesComponent', () => {
  let component: EditTypesComponent;
  let fixture: ComponentFixture<EditTypesComponent>;
  let typesService: jasmine.SpyObj<TypesService>;

  beforeEach(waitForAsync(() => {
    typesService = jasmine.createSpyObj<TypesService>('TypesService', ['getType', 'saveType', 'updateType', 'deleteType']);
    typesService.getType.and.returnValue(of(undefined));
    typesService.saveType.and.returnValue(Promise.resolve({} as DocumentReference<DocumentData>));
    typesService.updateType.and.returnValue(Promise.resolve());
    typesService.deleteType.and.returnValue(Promise.resolve());

    TestBed.configureTestingModule({
      imports: [ListeTypesModule, NoopAnimationsModule, RouterTestingModule],
      providers: [
        { provide: TypesService, useValue: typesService },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('calculates the end date as one year less one day after the start date', () => {
    component.typeForm.controls.dateDebut.setValue(moment('2026-03-01'));

    expect(component.typeForm.controls.dateFin.value?.format('YYYY-MM-DD')).toBe('2027-02-28');
  });

  it('does not save a type when the number of days is missing or below one', () => {
    for (const nombreJours of [null, 0]) {
      component.typeForm.setValue({
        dateDebut: moment('2026-01-01'),
        dateFin: moment('2026-12-31'),
        nom: 'Annual leave',
        anticipable: false,
        nombreJours,
      });

      component.onSubmit();
    }

    expect(typesService.saveType).not.toHaveBeenCalled();
  });

  it('saves a valid new type and returns to the type list', async () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    component.typeForm.setValue({
      dateDebut: moment('2026-01-01'),
      dateFin: moment('2026-12-31'),
      nom: 'Annual leave',
      anticipable: false,
      nombreJours: 25,
    });

    component.onSubmit();
    await fixture.whenStable();

    expect(typesService.saveType).toHaveBeenCalledWith(jasmine.objectContaining({
      nom: 'Annual leave',
      nombreJours: 25,
      anticipable: false,
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/types']);
  });
});
