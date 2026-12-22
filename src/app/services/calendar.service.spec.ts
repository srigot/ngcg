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
});
