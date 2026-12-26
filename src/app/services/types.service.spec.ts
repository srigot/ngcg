import { TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import moment from 'moment';
import { BehaviorSubject, of } from 'rxjs';
import { Conges } from '../models/conges';
import { TypeConges } from '../models/type-conges';
import { AuthService } from './auth.service';
import { CongesService } from './conges.service';
import { ParametrageService } from './parametrage.service';
import { TypesService } from './types.service';

describe('TypesService', () => {
  let service: TypesService;
  let showHistorique: boolean;
  let congesSubject: BehaviorSubject<Conges[]>;
  let congesLoadedSubject: BehaviorSubject<boolean>;

  const createType = (key: string, dateFin = moment().endOf('year')): TypeConges => ({
    key,
    dateDebut: moment().startOf('year'),
    dateFin,
    nom: key,
    nombreJours: 25,
    anticipable: false,
  });

  beforeEach(() => {
    showHistorique = true;
    congesSubject = new BehaviorSubject<Conges[]>([]);
    congesLoadedSubject = new BehaviorSubject(false);

    TestBed.configureTestingModule({
      providers: [
        { provide: Firestore, useValue: {} },
        { provide: AuthService, useValue: { user$: of(null) } },
        { provide: ParametrageService, useValue: { get showHistorique() { return showHistorique; } } },
        {
          provide: CongesService,
          useValue: { conges$: congesSubject, loaded$: congesLoadedSubject },
        },
      ],
    });
    service = TestBed.inject(TypesService);
  });

  const setTypes = (types: TypeConges[]) => {
    (Reflect.get(service, '_typesSubject') as BehaviorSubject<TypeConges[]>).next(types);
  };

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('filters historical types when history is hidden', () => {
    showHistorique = false;
    setTypes([
      createType('current-type', moment().startOf('year').add(1, 'day')),
      createType('historical-type', moment().startOf('year').subtract(1, 'day')),
    ]);

    let result: TypeConges[] = [];
    service.getAllTypes().subscribe(types => result = types);

    expect(result.map(type => type.key)).toEqual(['current-type']);
  });

  it('sums leave days by type across all leave records', () => {
    setTypes([createType('annual'), createType('sick')]);
    congesSubject.next([
      {
        key: 'leave-1',
        dateDebut: moment(),
        dateFin: moment(),
        joursPris: [
          { type: 'annual', nombreJours: 2 },
          { type: 'sick', nombreJours: 1 },
        ],
      },
      {
        key: 'leave-2',
        dateDebut: moment(),
        dateFin: moment(),
        joursPris: [{ type: 'annual', nombreJours: 3 }],
      },
    ]);

    let result: TypeConges[] = [];
    service.getTypesAvecRestantFiltres().subscribe(types => result = types);

    expect(result.find(type => type.key === 'annual')?.joursPoses).toBe(5);
    expect(result.find(type => type.key === 'sick')?.joursPoses).toBe(1);
  });

  it('combines type and leave loading states', () => {
    const loaded: boolean[] = [];
    service.loaded$.subscribe(value => loaded.push(value));

    congesLoadedSubject.next(true);

    expect(loaded).toEqual([false, true]);
  });

  it('returns a type by key and undefined for an unknown key', () => {
    setTypes([createType('annual')]);
    let result: TypeConges | undefined;

    service.getType('annual').subscribe(type => result = type);
    expect(result?.key).toBe('annual');

    service.getType('unknown').subscribe(type => result = type);
    expect(result).toBeUndefined();
  });

  it('rejects writes when there is no signed-in user', () => {
    const type = createType('annual');

    expect(() => service.saveType(type)).toThrowError('Cannot save absence types without a signed-in user');
    expect(() => service.updateType(type)).toThrowError('Cannot update absence types without a signed-in user');
    expect(() => service.deleteType(type.key)).toThrowError('Cannot delete absence types without a signed-in user');
  });
});
