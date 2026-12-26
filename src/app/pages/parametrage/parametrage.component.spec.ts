import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BehaviorSubject } from 'rxjs';
import { ParametrageService } from 'src/app/services/parametrage.service';
import { TemplatesModule } from 'src/app/templates/templates.module';

import { ParametrageComponent } from './parametrage.component';

describe('ParametrageComponent', () => {
  let component: ParametrageComponent;
  let fixture: ComponentFixture<ParametrageComponent>;
  let showHistorique$: BehaviorSubject<boolean>;
  let modifyParamShowHistorique: jasmine.Spy;

  beforeEach(waitForAsync(() => {
    showHistorique$ = new BehaviorSubject(true);
    modifyParamShowHistorique = jasmine.createSpy('modifyParamShowHistorique');

    TestBed.configureTestingModule({
      declarations: [ParametrageComponent],
      imports: [ReactiveFormsModule, MatListModule, MatSlideToggleModule, TemplatesModule],
      providers: [{
        provide: ParametrageService,
        useValue: { showHistorique$, modifyParamShowHistorique },
      }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ParametrageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reflects history-setting updates in the form', () => {
    showHistorique$.next(false);

    expect(component.parametrageForm.value.showHistorique).toBe(false);
  });

  it('persists the selected history setting', () => {
    component.showHistoriqueChange({ checked: false } as MatSlideToggleChange);

    expect(modifyParamShowHistorique).toHaveBeenCalledWith(false);
  });
});
