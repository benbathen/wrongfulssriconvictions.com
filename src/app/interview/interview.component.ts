import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-interview',
  imports: [RouterLink],
  templateUrl: './interview.component.html',
  styleUrls: ['./interview.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InterviewComponent {}
