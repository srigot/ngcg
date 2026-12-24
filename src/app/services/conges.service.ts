import { Injectable } from '@angular/core';
import { addDoc, collection, collectionData, CollectionReference, deleteDoc, doc, DocumentData, DocumentReference, Firestore, FirestoreDataConverter, orderBy, query, updateDoc, WithFieldValue } from '@angular/fire/firestore';
import moment from 'moment';
import { BehaviorSubject, Observable, of, Subscription } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';
import { convertToDate, convertToTimestamp } from '../helpers/types-converters';
import { Conges } from '../models/conges';
import { AuthService } from './auth.service';
import { CalendarService } from './calendar.service';
import { ParametrageService } from './parametrage.service';

@Injectable({
  providedIn: 'root'
})
export class CongesService {
  private congesRef: CollectionReference<Conges, DocumentData> | null = null;
  private _congesSubject = new BehaviorSubject<Conges[]>([]);
  private _loadedSubject = new BehaviorSubject<boolean>(false);
  private _subscription: Subscription | null = null;

  private _converter: FirestoreDataConverter<Conges> = {
    toFirestore(conge: WithFieldValue<Conges>): DocumentData {
      return {
        dateDebut: convertToTimestamp(conge.dateDebut as moment.Moment),
        dateFin: convertToTimestamp(conge.dateFin as moment.Moment),
        joursPris: conge.joursPris,
        eventId: conge.eventId ?? null,
        previsionnel: conge.previsionnel ?? null,
      }
    },
    fromFirestore(snapshot, options): Conges {
      const data = snapshot.data(options);
      return {
        dateDebut: convertToDate(data.dateDebut)!,
        dateFin: convertToDate(data.dateFin)!,
        joursPris: data.joursPris,
        eventId: data.eventId,
        previsionnel: data.previsionnel ?? null,
        key: data.key,
      }
    }
  }

  constructor(
    private _firestore: Firestore,
    public auth: AuthService,
    private calendarService: CalendarService,
    private parametrageService: ParametrageService,
  ) {
    this.auth.user$.pipe(
      tap(user => {
        this._loadedSubject.next(false);
        this.congesRef = user
          ? collection(this._firestore, 'users/' + user.uid + '/conges').withConverter(this._converter)
          : null;
      }), switchMap(user => {
        if (!user || !this.congesRef) {
          return of([]) as Observable<Conges[]>;
        }
        return collectionData(query(this.congesRef, orderBy('dateDebut')), { idField: 'key' }) as Observable<Conges[]>;
      }),
    ).subscribe(conges => {
      this._congesSubject.next(conges);
      this._loadedSubject.next(true);
    });
  }

  public getAllConges(): Observable<Conges[]> {
    return this._congesSubject.pipe(
      map(conges => conges.filter(conge => this.parametrageService.showHistorique || moment().startOf('year').isBefore(conge.dateFin)))
    );
  }

  public get conges$() {
    return this._congesSubject;
  }

  public get loaded$(): Observable<boolean> {
    return this._loadedSubject.asObservable();
  }

  getConge(key: string): Observable<Conges | undefined> {
    return this._congesSubject.pipe(
      map(conges => conges.find(c => c.key === key))
    );
  }

  updateConge(conges: Conges): Promise<void> {
    if (!this.congesRef) throw new Error('Cannot update absences without a signed-in user');
    const refDoc = doc(this.congesRef, conges.key).withConverter(this._converter);
    return updateDoc(refDoc, this._converter.toFirestore(conges));
  }

  saveConges(conges: Conges): Promise<DocumentReference<DocumentData>> {
    if (!this.congesRef) throw new Error('Cannot save absences without a signed-in user');
    return addDoc(this.congesRef, this._converter.toFirestore(conges));
  }

  updateCongeWithCalendar(conges: Conges): Promise<void> {
    return this.calendarService.mettreAJourCalendrier(conges)
      .then((retourCalendar) => {
        this.updateEventId(conges, retourCalendar);
        return this.updateConge(conges);
      });
  }

  saveCongesWithCalendar(conges: Conges): Promise<DocumentReference<DocumentData>> {
    return this.calendarService.mettreAJourCalendrier(conges)
      .then((retourCalendar) => {
        this.updateEventId(conges, retourCalendar);
        return this.saveConges(conges);
      });
  }

  deleteConges(conge: Pick<Conges, 'key' | 'eventId'>): Promise<void> {
    if (!this.congesRef) throw new Error('Cannot delete absences without a signed-in user');
    if (conge.eventId === null || conge.eventId === undefined) {
      return this.deleteDocument(conge.key);
    }
    return this.calendarService.deleteEvent(conge.eventId).then(() => this.deleteDocument(conge.key));
  }

  private deleteDocument(key: string): Promise<void> {
    if (!this.congesRef) throw new Error('Cannot delete absences without a signed-in user');
    const refDoc = doc(this.congesRef, key).withConverter(this._converter);
    return deleteDoc(refDoc);
  }

  private updateEventId(conges: Conges, retourCalendar: { result?: { id?: string } } | null | undefined) {
    const eventId = retourCalendar?.result?.id;
    if (eventId !== undefined && eventId !== null) {
      conges.eventId = eventId;
    }
  }

}
