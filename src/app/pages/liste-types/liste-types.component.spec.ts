import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { TypesService } from 'src/app/services/types.service';
import { ListeTypesModule } from './liste-types.module';

import { ListeTypesComponent } from './liste-types.component';

describe('ListeTypesComponent', () => {
  let component: ListeTypesComponent;
  let fixture: ComponentFixture<ListeTypesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ListeTypesModule, RouterTestingModule],
      providers: [{ provide: TypesService, useValue: { getTypesAvecRestantFiltres: () => of([]) } }]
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
});
