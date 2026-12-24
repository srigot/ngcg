import { TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import moment from 'moment';
import { of } from 'rxjs';
import { Conges } from '../models/conges';
import { AuthService } from './auth.service';
import { CalendarService } from './calendar.service';
import { ParametrageService } from './parametrage.service';

import { CongesService } from './conges.service';

describe('CongesService', () => {
  let calendarService: jasmine.SpyObj<CalendarService>;

  const createConge = (eventId?: string): Conges => ({
    key: 'leave-id',
    dateDebut: moment('2026-12-22'),
    dateFin: moment('2026-12-23'),
    joursPris: [],
    eventId,
  });

  beforeEach(() => {
    calendarService = jasmine.createSpyObj<CalendarService>('CalendarService', ['mettreAJourCalendrier', 'deleteEvent']);
    TestBed.configureTestingModule({
      providers: [
        { provide: Firestore, useValue: {} },
        { provide: AuthService, useValue: { user$: of(null) } },
        { provide: CalendarService, useValue: calendarService },
        { provide: ParametrageService, useValue: { showHistorique: true } },
      ],
    });
  });

  it('should be created', () => {
    const service: CongesService = TestBed.inject(CongesService);
    expect(service).toBeTruthy();
  });

  it('serializes an undefined event ID as null for Firestore', () => {
    const service: CongesService = TestBed.inject(CongesService);
    const conge = createConge();

    expect(Reflect.get(service, '_converter').toFirestore(conge).eventId).toBeNull();
  });

  it('persists the newly-created calendar event ID when updating a leave without one', async () => {
    const service: CongesService = TestBed.inject(CongesService);
    const conge = createConge();
    calendarService.mettreAJourCalendrier.and.returnValue(Promise.resolve({ result: { id: 'new-event-id' } }));
    spyOn(service, 'updateConge').and.returnValue(Promise.resolve());

    await service.updateCongeWithCalendar(conge);

    expect(conge.eventId).toBe('new-event-id');
    expect(service.updateConge).toHaveBeenCalledWith(jasmine.objectContaining({ eventId: 'new-event-id' }));
  });

  it('preserves an existing calendar event ID when the update response has no ID', async () => {
    const service: CongesService = TestBed.inject(CongesService);
    const conge = createConge('existing-event-id');
    calendarService.mettreAJourCalendrier.and.returnValue(Promise.resolve({ result: {} }));
    spyOn(service, 'updateConge').and.returnValue(Promise.resolve());

    await service.updateCongeWithCalendar(conge);

    expect(conge.eventId).toBe('existing-event-id');
    expect(service.updateConge).toHaveBeenCalledWith(jasmine.objectContaining({ eventId: 'existing-event-id' }));
  });

  it('deletes the calendar event before deleting the leave document', async () => {
    const service: CongesService = TestBed.inject(CongesService);
    Reflect.set(service, 'congesRef', {});
    const conge = createConge('existing-event-id');
    const calls: string[] = [];
    calendarService.deleteEvent.and.callFake(() => {
      calls.push('calendar');
      return Promise.resolve();
    });
    const deleteDocument = jasmine.createSpy('deleteDocument').and.callFake(() => {
      calls.push('firestore');
      return Promise.resolve();
    });
    Reflect.set(service, 'deleteDocument', deleteDocument);

    await service.deleteConges(conge);

    expect(calendarService.deleteEvent).toHaveBeenCalledWith('existing-event-id');
    expect(deleteDocument).toHaveBeenCalledWith(conge.key);
    expect(calls).toEqual(['calendar', 'firestore']);
  });

  it('deletes the leave document without calling Calendar when its event ID is missing', async () => {
    const service: CongesService = TestBed.inject(CongesService);
    Reflect.set(service, 'congesRef', {});
    const conge = createConge();
    const deleteDocument = jasmine.createSpy('deleteDocument').and.returnValue(Promise.resolve());
    Reflect.set(service, 'deleteDocument', deleteDocument);

    await service.deleteConges(conge);

    expect(calendarService.deleteEvent).not.toHaveBeenCalled();
    expect(deleteDocument).toHaveBeenCalledWith(conge.key);
  });

  it('does not delete the leave document when calendar deletion fails', async () => {
    const service: CongesService = TestBed.inject(CongesService);
    Reflect.set(service, 'congesRef', {});
    const conge = createConge('existing-event-id');
    const syncError = new Error('Calendar unavailable');
    calendarService.deleteEvent.and.returnValue(Promise.reject(syncError));
    const deleteDocument = jasmine.createSpy('deleteDocument').and.returnValue(Promise.resolve());
    Reflect.set(service, 'deleteDocument', deleteDocument);

    await expectAsync(service.deleteConges(conge)).toBeRejectedWith(syncError);

    expect(deleteDocument).not.toHaveBeenCalled();
  });
});
