import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { of } from 'rxjs';
import { ParametrageService } from 'src/app/services/parametrage.service';
import { TemplatesModule } from 'src/app/templates/templates.module';

import { ParametrageComponent } from './parametrage.component';

describe('ParametrageComponent', () => {
  let component: ParametrageComponent;
  let fixture: ComponentFixture<ParametrageComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ParametrageComponent],
      imports: [ReactiveFormsModule, MatListModule, MatSlideToggleModule, TemplatesModule],
      providers: [{
        provide: ParametrageService,
        useValue: { showHistorique$: of(true), modifyParamShowHistorique: () => undefined },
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
});
