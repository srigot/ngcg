import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { CongesService } from 'src/app/services/conges.service';
import { TypesService } from 'src/app/services/types.service';
import { ListeCongesModule } from '../liste-conges.module';

import { EditComponent } from './edit.component';

describe('EditComponent', () => {
  let component: EditComponent;
  let fixture: ComponentFixture<EditComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ListeCongesModule, NoopAnimationsModule, RouterTestingModule],
      providers: [
        { provide: CongesService, useValue: { getConge: () => of(null) } },
        { provide: TypesService, useValue: { getTypesAvecRestantFiltres: () => of([]) } },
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
});
