import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-gofundme',
  imports: [RouterLink],
  templateUrl: './gofundme.component.html',
  styleUrls: ['./gofundme.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GofundmeComponent {}
