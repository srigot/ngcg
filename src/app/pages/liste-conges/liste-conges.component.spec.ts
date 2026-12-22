import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { CongesService } from 'src/app/services/conges.service';
import { ListeCongesModule } from './liste-conges.module';

import { ListeCongesComponent } from './liste-conges.component';

describe('ListeCongesComponent', () => {
  let component: ListeCongesComponent;
  let fixture: ComponentFixture<ListeCongesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ListeCongesModule, RouterTestingModule],
      providers: [{ provide: CongesService, useValue: { getAllConges: () => of([]) } }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListeCongesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
