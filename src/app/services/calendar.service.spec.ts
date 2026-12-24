import { TestBed } from '@angular/core/testing';
import moment from 'moment';
import { Conges } from '../models/conges';
import { AuthService } from './auth.service';
import { CalendarService } from './calendar.service';

describe('CalendarService', () => {
  let ensureCalendarAccess: jasmine.Spy;
  let calendarEvents: any;
  let gapiMock: any;

  beforeEach(() => {
    ensureCalendarAccess = jasmine.createSpy('ensureCalendarAccess').and.returnValue(Promise.resolve());
    calendarEvents = {
      list: jasmine.createSpy('list').and.returnValue(Promise.resolve({})),
      insert: jasmine.createSpy('insert').and.returnValue(Promise.resolve({})),
      update: jasmine.createSpy('update').and.returnValue(Promise.resolve({})),
      delete: jasmine.createSpy('delete').and.returnValue(Promise.resolve({})),
    };
    gapiMock = { client: { calendar: { events: calendarEvents } } };
    (window as any).gapi = gapiMock;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { ensureCalendarAccess } },
      ],
    });
  });

  afterEach(() => {
    delete (window as any).gapi;
  });

  it('should be created', () => {
    const service: CalendarService = TestBed.inject(CalendarService);
    expect(service).toBeTruthy();
  });

  it('authorizes before updating a calendar event', async () => {
    const service = TestBed.inject(CalendarService);
    const calls: string[] = [];
    ensureCalendarAccess.and.callFake(() => Promise.resolve().then(() => calls.push('authorize')));
    calendarEvents.update.and.callFake(() => {
      calls.push('update');
      return Promise.resolve({});
    });
    const conge = {
      eventId: 'event-id',
      dateDebut: moment('2026-12-22'),
      dateFin: moment('2026-12-23'),
      previsionnel: false,
    } as Conges;

    await service.updateEvent(conge);

    expect(calls).toEqual(['authorize', 'update']);
    expect(ensureCalendarAccess).toHaveBeenCalled();
    expect(calendarEvents.update).toHaveBeenCalledWith(jasmine.objectContaining({
      calendarId: 'primary',
      eventId: 'event-id',
    }));
  });

  it('creates a calendar event when the leave has no event ID', async () => {
    const service = TestBed.inject(CalendarService);
    const response = { result: { id: 'new-event-id' } };
    calendarEvents.insert.and.returnValue(Promise.resolve(response));
    const conge = {
      dateDebut: moment('2026-12-22'),
      dateFin: moment('2026-12-23'),
      previsionnel: false,
    } as Conges;

    const result = await service.mettreAJourCalendrier(conge);

    expect(calendarEvents.insert).toHaveBeenCalledWith(jasmine.objectContaining({ calendarId: 'primary' }));
    expect(calendarEvents.update).not.toHaveBeenCalled();
    expect(result).toBe(response);
  });

  it('creates a replacement calendar event when updating the existing event returns 404', async () => {
    const service = TestBed.inject(CalendarService);
    const response = { result: { id: 'replacement-event-id' } };
    calendarEvents.update.and.returnValue(Promise.reject({ status: 404 }));
    calendarEvents.insert.and.returnValue(Promise.resolve(response));
    const conge = {
      eventId: 'missing-event-id',
      dateDebut: moment('2026-12-22'),
      dateFin: moment('2026-12-23'),
      previsionnel: false,
    } as Conges;

    const result = await service.mettreAJourCalendrier(conge);

    expect(calendarEvents.update).toHaveBeenCalledWith(jasmine.objectContaining({ eventId: 'missing-event-id' }));
    expect(calendarEvents.insert).toHaveBeenCalled();
    expect(result).toBe(response);
  });

  it('deletes an existing calendar event', async () => {
    const service = TestBed.inject(CalendarService);

    await service.deleteEvent('event-id');

    expect(ensureCalendarAccess).toHaveBeenCalled();
    expect(calendarEvents.delete).toHaveBeenCalledWith({
      calendarId: 'primary',
      eventId: 'event-id',
    });
  });

  it('treats a calendar event that is already absent as deleted', async () => {
    const service = TestBed.inject(CalendarService);
    calendarEvents.delete.and.returnValue(Promise.reject({ status: 404 }));

    await expectAsync(service.deleteEvent('missing-event-id')).toBeResolved();
  });

  it('propagates calendar deletion errors other than 404', async () => {
    const service = TestBed.inject(CalendarService);
    const syncError = { status: 500 };
    calendarEvents.delete.and.returnValue(Promise.reject(syncError));

    await expectAsync(service.deleteEvent('event-id')).toBeRejectedWith(syncError);
  });
});
