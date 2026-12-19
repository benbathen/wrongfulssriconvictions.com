import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-medicating-normal',
  imports: [RouterLink],
  templateUrl: './medicating-normal.component.html',
  styleUrls: ['./medicating-normal.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MedicatingNormalComponent {}
