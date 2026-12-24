import { Injectable } from '@angular/core';
import moment from 'moment';
import { Conges } from '../models/conges';
import { AuthService } from './auth.service';

declare const gapi: any;

const CALENDAR_ID = 'primary';
const COLOR_ID = '2';

@Injectable({
  providedIn: 'root'
})
export class CalendarService {

  constructor(private authService: AuthService) { }

  async getListeCalendrier(): Promise<any> {
    await this.authService.ensureCalendarAccess();
    return gapi.client.calendar.events.list({ calendarId: CALENDAR_ID }).then((res: any) => {
      console.log(res);
    });
  }

  async insertEvent(conge: Conges): Promise<any> {
    await this.authService.ensureCalendarAccess();
    return gapi.client.calendar.events.insert({
      calendarId: CALENDAR_ID,
      ...this.getDatas(conge),
    });
  }

  async updateEvent(conge: Conges): Promise<any> {
    await this.authService.ensureCalendarAccess();
    return gapi.client.calendar.events.update({
      calendarId: CALENDAR_ID,
      eventId: conge.eventId,
      ...this.getDatas(conge),
    });
  }

  async deleteEvent(eventId: string): Promise<void> {
    await this.authService.ensureCalendarAccess();
    try {
      await gapi.client.calendar.events.delete({
        calendarId: CALENDAR_ID,
        eventId,
      });
    } catch (err) {
      if ((err as { status?: number }).status !== 404) {
        throw err;
      }
    }
  }

  private getDatas(conge: Conges): any {
    const dateFinPlusUn = moment(conge.dateFin).add(1, 'days');
    return {
      start: {
        dateTime: conge.dateDebut.toDate(),
      },
      end: {
        dateTime: dateFinPlusUn.toDate(),
      },
      summary: 'Congés' + (conge.previsionnel ? ' - prévisionnel' : ''),
      colorId: COLOR_ID,
    };
  }

  async mettreAJourCalendrier(data: Conges): Promise<any> {
    if (data.eventId === null || data.eventId === undefined) {
      return this.insertEvent(data);
    } else {
      try {
        const val = await this.updateEvent(data);
        return await Promise.resolve(val);
      } catch (err) {
        if ((err as { status?: number }).status === 404) {
          return this.insertEvent(data);
        } else {
          return Promise.reject(err);
        }
      }
    }
  }


}
