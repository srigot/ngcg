import { Component, inject, Signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { Conges } from 'src/app/models/conges';
import { CongesService } from 'src/app/services/conges.service';

interface AffichageConges extends Conges {
  totalJours: number;
}

@Component({
  selector: 'app-liste-conges',
  templateUrl: './liste-conges.component.html',
  styleUrls: ['./liste-conges.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ListeCongesComponent {
  private _congesService = inject(CongesService);

  displayedColumns: string[] = ['dateDebut', 'dateFin', 'joursPris', 'actions'];
  public listeConges: Signal<AffichageConges[]>;
  public isLoaded: Signal<boolean> = toSignal(this._congesService.loaded$, { initialValue: false });

  constructor() {
    this.listeConges = toSignal(this._congesService.getAllConges().pipe(
      map(conges => conges.map(conge => ({ ...conge, totalJours: conge.joursPris.reduce((a, b) => a + b.nombreJours, 0) })))
    ), { initialValue: [] });
  }

}
