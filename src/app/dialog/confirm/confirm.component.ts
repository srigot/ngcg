
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

@Component({
    selector: 'app-confirm',
    imports: [MatDialogModule, MatButtonModule],
    templateUrl: './confirm.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./confirm.component.scss']
})
export class ConfirmComponent {}
