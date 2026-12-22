import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-default-page',
    templateUrl: './default-page.component.html',
    styleUrls: ['./default-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class DefaultPageComponent {
  @Input() titre? : string;
}
