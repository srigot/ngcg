import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import moment from 'moment';
import { BehaviorSubject, of } from 'rxjs';
import { TypeConges } from 'src/app/models/type-conges';
import { TypesService } from 'src/app/services/types.service';
import { ListeTypesModule } from './liste-types.module';

import { ListeTypesComponent } from './liste-types.component';

describe('ListeTypesComponent', () => {
  let component: ListeTypesComponent;
  let fixture: ComponentFixture<ListeTypesComponent>;
  let typesSubject: BehaviorSubject<TypeConges[]>;

  beforeEach(waitForAsync(() => {
    typesSubject = new BehaviorSubject<TypeConges[]>([]);
    TestBed.configureTestingModule({
      imports: [ListeTypesModule, RouterTestingModule],
      providers: [{
        provide: TypesService,
        useValue: { getTypesAvecRestantFiltres: () => typesSubject, loaded$: of(true) }
      }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListeTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show a helpful message when there are no leave types', () => {
    expect(fixture.nativeElement.querySelector('.empty-state')).not.toBeNull();
  });

  it('colors the remaining-days badge based on the remaining balance', () => {
    const type = (key: string, nombreJours: number, joursPoses: number): TypeConges => ({
      key,
      nom: key,
      nombreJours,
      joursPoses,
      anticipable: false,
      dateDebut: moment(),
      dateFin: moment()
    });

    typesSubject.next([
      type('Disponible', 10, 4),
      type('Épuisé', 10, 10),
      type('Dépassé', 10, 12)
    ]);
    fixture.detectChanges();

    const badges = fixture.nativeElement.querySelectorAll('.status-badge');
    expect(badges.length).toBe(3);
    expect(badges[0].textContent.trim()).toBe('6');
    expect(badges[0].classList).toContain('status-badge--success');
    expect(badges[1].textContent.trim()).toBe('0');
    expect(badges[1].classList).toContain('status-badge--warning');
    expect(badges[2].textContent.trim()).toBe('-2');
    expect(badges[2].classList).toContain('status-badge--warning');
  });
});
