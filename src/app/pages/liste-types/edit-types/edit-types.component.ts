import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import moment from 'moment';
import { Moment } from 'moment';
import { ConfirmComponent } from 'src/app/dialog/confirm/confirm.component';
import { TypeConges } from 'src/app/models/type-conges';
import { TypesService } from 'src/app/services/types.service';

@UntilDestroy()
@Component({
    selector: 'app-edit-types',
    templateUrl: './edit-types.component.html',
    styleUrls: ['./edit-types.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class EditTypesComponent implements OnInit {
  typeForm = this.fb.group({
    dateDebut: [null],
    dateFin: [null],
    nom: [null, Validators.required],
    anticipable: [false],
    nombreJours: [null, [Validators.required, Validators.min(1)]],
  });

  public modeEdition = false;
  private key = '';

  constructor(
    private fb: UntypedFormBuilder, private route: ActivatedRoute, private router: Router, private typesServices: TypesService,
    private dialog: MatDialog) { }

  ngOnInit() {
    if (this.isUrlModeEdition()) {
      this.modeEdition = true;
      this.key = this.route.snapshot.params.id;
      this.typesServices.getType(this.key)
        .pipe(untilDestroyed(this))
        .subscribe(t => {
          if (t) {
            this.typeForm.patchValue(t);
          }
        });
    } else {
      this.typeForm.controls.dateDebut.valueChanges
        .pipe(untilDestroyed(this))
        .subscribe((value) => this._calculerDateFin(value));
    }
  }

  onSubmit() {
    let retour: Promise<any>;
    const raw = this.typeForm.getRawValue();
    if (this.typeForm.invalid || !raw.dateDebut || !raw.dateFin || !raw.nom) {
      return;
    }
    const data: TypeConges = {
      key: this.key,
      dateDebut: raw.dateDebut as Moment,
      dateFin: raw.dateFin as Moment,
      nom: raw.nom,
      nombreJours: raw.nombreJours ?? 0,
      anticipable: raw.anticipable ?? false,
    };
    if (this.modeEdition) {
      retour = this.typesServices.updateType(data);
    } else {
      retour = this.typesServices.saveType(data);
    }
    retour.then(() => {
      this.retourListe();
    });
  }

  onDelete() {
    const dialogRef = this.dialog.open(ConfirmComponent, {
      width: '250px'
    });
    dialogRef.afterClosed().pipe(untilDestroyed(this))
      .subscribe(result => {
        if (result) {
          this.typesServices.deleteType(this.key).then(() => {
            this.retourListe();
          });
        }
      });
  }

  close() {
    this.retourListe();
  }

  private isUrlModeEdition(): boolean {
    return (this.route.snapshot.url.length > 1 && this.route.snapshot.url[0].path === 'edit');
  }

  private retourListe() {
    this.router.navigate(['/types']);
  }

  private _calculerDateFin(value: Moment): void {
    if (value.isValid()) {
      const newDateFin = moment(value).add(12, 'months').subtract(1, 'day');
      this.typeForm.patchValue({ dateFin: newDateFin });
    }
  }
}
