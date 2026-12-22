import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { TypesService } from 'src/app/services/types.service';
import { ListeTypesModule } from '../liste-types.module';

import { EditTypesComponent } from './edit-types.component';

describe('EditTypesComponent', () => {
  let component: EditTypesComponent;
  let fixture: ComponentFixture<EditTypesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ListeTypesModule, NoopAnimationsModule, RouterTestingModule],
      providers: [
        { provide: TypesService, useValue: { getType: () => of(null) } },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
